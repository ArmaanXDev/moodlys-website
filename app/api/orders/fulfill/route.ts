import { NextResponse } from "next/server";
import { deferServerTask } from "@/lib/defer-server-task";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyOrderShipped } from "@/lib/orders-notify";
import { persistCustomerWhatsappWamid } from "@/lib/orders/persist-whatsapp";
import type { StoredOrder } from "@/lib/orders";
import { normalizeOrderReference, parseOrderReferenceLookup } from "@/lib/orders/lookup";
import { getOrderReference } from "@/lib/orders/reference";
import { shadowfaxConfig } from "@/lib/config/shadowfax";
import { dispatchShadowfaxForwardOrder } from "@/lib/shadowfax/dispatch-forward";

function authorized(request: Request) {
  const secret = process.env.ORDER_FULFILLMENT_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  return request.headers.get("x-moodlys-fulfillment-secret") === secret;
}

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function canFulfill(order: StoredOrder) {
  if (order.status === "paid") return true;
  if (order.status === "pending_payment" && order.payment_provider === "cod") return true;
  return false;
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const orderId = normalizeOrderReference(asString(body.orderId));
  let trackingRef = asString(body.trackingRef);
  const courier = asString(body.courier).toLowerCase();
  const skipShadowfax = body.shadowfax === false || courier === "manual";

  if (!orderId) {
    return NextResponse.json({ ok: false, message: "orderId is required (UUID or MD ref, e.g. MD001)." }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Database unavailable." }, { status: 503 });
  }

  const lookup = parseOrderReferenceLookup(orderId);
  if (!lookup) {
    return NextResponse.json({ ok: false, message: "Invalid order reference." }, { status: 400 });
  }

  let query = supabase.from("orders").select(
    "id, order_ref, status, payment_provider, fulfillment_status, shipped_at, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, tracking_ref, courier_partner, shadowfax_status",
  );

  if (lookup.kind === "uuid") {
    query = query.eq("id", lookup.value);
  } else if (lookup.kind === "order_ref") {
    query = query.eq("order_ref", lookup.value);
  } else {
    query = query.ilike("id", `${lookup.value}%`);
  }

  const { data, error } = await query.maybeSingle();

  if (error || !data) {
    return NextResponse.json({ ok: false, message: "Order not found." }, { status: 404 });
  }

  const order = data as StoredOrder;
  const sfx = shadowfaxConfig();
  const wantsShadowfax =
    !skipShadowfax &&
    (courier === "shadowfax" || (!trackingRef && sfx.enabled && sfx.autoDispatchOnFulfill));

  if (wantsShadowfax && !trackingRef) {
    const dispatched = await dispatchShadowfaxForwardOrder(order);
    if (!dispatched.ok) {
      return NextResponse.json({ ok: false, message: dispatched.message }, { status: 502 });
    }
    trackingRef = dispatched.awb;
  }

  if (!canFulfill(order)) {
    return NextResponse.json({
      ok: false,
      message: "Order is not ready to ship (must be paid or COD pending_payment).",
    });
  }

  const now = new Date().toISOString();
  const usedShadowfax = wantsShadowfax && Boolean(trackingRef);
  const fulfillmentStatus = usedShadowfax ? "processing" : "shipped";

  const { error: updateError } = await supabase
    .from("orders")
    .update({
      fulfillment_status: fulfillmentStatus,
      shipped_at: fulfillmentStatus === "shipped" ? now : order.shipped_at ?? null,
      tracking_ref: trackingRef || order.tracking_ref || null,
      courier_partner: usedShadowfax ? "shadowfax" : order.courier_partner ?? null,
      shadowfax_status: usedShadowfax ? "new" : order.shadowfax_status ?? null,
    })
    .eq("id", order.id);

  if (updateError) {
    return NextResponse.json({ ok: false, message: "Could not update order." }, { status: 500 });
  }

  const shippedOrder: StoredOrder = {
    ...order,
    fulfillment_status: fulfillmentStatus,
    shipped_at: fulfillmentStatus === "shipped" ? now : order.shipped_at ?? null,
    tracking_ref: trackingRef || order.tracking_ref || null,
    courier_partner: usedShadowfax ? "shadowfax" : order.courier_partner ?? null,
  };

  deferServerTask(async () => {
    try {
      const wa = await notifyOrderShipped(shippedOrder, trackingRef);
      if (wa.messageId) {
        await persistCustomerWhatsappWamid(order.id, wa.messageId);
      }
    } catch (err) {
      console.error("Ship notification failed:", err);
    }
  });

  return NextResponse.json({
    ok: true,
    id: order.id,
    ref: getOrderReference(order),
    trackingRef: trackingRef || order.tracking_ref || null,
    courier: usedShadowfax ? "shadowfax" : "manual",
    message: usedShadowfax
      ? "Shadowfax forward order created. Customer email and WhatsApp are sending in the background with AWB tracking."
      : "Order marked shipped. Customer email and WhatsApp are sending in the background.",
  });
}
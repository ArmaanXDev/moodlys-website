import { NextResponse } from "next/server";
import { deferServerTask } from "@/lib/defer-server-task";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyOrderShipped } from "@/lib/orders-notify";
import { persistCustomerWhatsappWamid } from "@/lib/orders/persist-whatsapp";
import type { StoredOrder } from "@/lib/orders";
import { isFullUuid, normalizeOrderReference } from "@/lib/orders/lookup";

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
  const trackingRef = asString(body.trackingRef);

  if (!orderId) {
    return NextResponse.json({ ok: false, message: "orderId is required (UUID or ref prefix)." }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Database unavailable." }, { status: 503 });
  }

  let query = supabase
    .from("orders")
    .select(
      "id, status, payment_provider, fulfillment_status, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, tracking_ref",
    );

  if (isFullUuid(orderId)) {
    query = query.eq("id", orderId);
  } else {
    query = query.ilike("id", `${orderId.toLowerCase()}%`);
  }

  const { data, error } = await query.maybeSingle();

  if (error || !data) {
    return NextResponse.json({ ok: false, message: "Order not found." }, { status: 404 });
  }

  const order = data as StoredOrder;
  if (!canFulfill(order)) {
    return NextResponse.json({
      ok: false,
      message: "Order is not ready to ship (must be paid or COD pending_payment).",
    });
  }

  const now = new Date().toISOString();
  const { error: updateError } = await supabase
    .from("orders")
    .update({
      fulfillment_status: "shipped",
      shipped_at: now,
      tracking_ref: trackingRef || order.tracking_ref || null,
    })
    .eq("id", order.id);

  if (updateError) {
    return NextResponse.json({ ok: false, message: "Could not update order." }, { status: 500 });
  }

  const shippedOrder: StoredOrder = {
    ...order,
    fulfillment_status: "shipped",
    shipped_at: now,
    tracking_ref: trackingRef || order.tracking_ref || null,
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
    ref: order.id.slice(0, 8).toUpperCase(),
    message: "Order marked shipped. Customer email and WhatsApp are sending in the background.",
  });
}
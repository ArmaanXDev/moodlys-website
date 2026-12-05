import { NextResponse } from "next/server";
import { isShadowfaxReady } from "@/lib/config/shadowfax";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildReversePickupPayload } from "@/lib/shadowfax/build-reverse-order";
import { checkReverseServiceability, placeReversePickupOrder } from "@/lib/shadowfax/reverse";
import type { StoredOrder } from "@/lib/orders";
import { normalizeOrderReference, parseOrderReferenceLookup } from "@/lib/orders/lookup";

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

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  if (!isShadowfaxReady()) {
    return NextResponse.json({ ok: false, message: "Shadowfax reverse logistics is not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const orderId = normalizeOrderReference(asString(body.orderId));
  const returnReason = asString(body.returnReason) || "Damaged in transit — approved return pickup";

  if (!orderId) {
    return NextResponse.json({ ok: false, message: "orderId is required (UUID or MD ref)." }, { status: 400 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Database unavailable." }, { status: 503 });
  }

  const lookup = parseOrderReferenceLookup(orderId);
  if (!lookup) {
    return NextResponse.json({ ok: false, message: "Invalid order reference." }, { status: 400 });
  }

  let query = supabase
    .from("orders")
    .select(
      "id, order_ref, status, payment_provider, fulfillment_status, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, tracking_ref, shadowfax_reverse_awb",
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
  const payload = buildReversePickupPayload(order, returnReason);
  if ("error" in payload) {
    return NextResponse.json({ ok: false, message: payload.error }, { status: 400 });
  }

  const pin = String(payload.customer_details.pincode);
  const serviceability = await checkReverseServiceability([pin]);
  if (!serviceability.ok) {
    return NextResponse.json({ ok: false, message: serviceability.message }, { status: 502 });
  }
  if (!serviceability.serviceable) {
    return NextResponse.json({ ok: false, message: "Customer PIN is not serviceable for reverse pickup." }, { status: 400 });
  }

  const placed = await placeReversePickupOrder(payload);
  if (!placed.ok) {
    return NextResponse.json({ ok: false, message: placed.message, errors: placed.errors }, { status: 502 });
  }

  const awb = placed.data?.awb_number?.trim();
  if (!awb) {
    return NextResponse.json({ ok: false, message: "Shadowfax did not return a reverse AWB." }, { status: 502 });
  }

  await supabase
    .from("orders")
    .update({
      shadowfax_reverse_awb: awb,
      courier_partner: "shadowfax",
      shadowfax_status: placed.data?.status ?? "reverse_pickup_created",
    })
    .eq("id", order.id);

  return NextResponse.json({
    ok: true,
    reverseAwb: awb,
    clientOrderId: payload.order_details.client_order_id,
    message: "Reverse pickup created with Shadowfax.",
  });
}
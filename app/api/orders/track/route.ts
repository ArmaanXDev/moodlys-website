import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  orderMatchesGuestProof,
  normalizeOrderReference,
  parseOrderReferenceLookup,
  isValidOrderReference,
} from "@/lib/orders/lookup";
import { getOrderReference } from "@/lib/orders/reference";
import { orderStatusLabel } from "@/lib/orders/display";
import { fulfillmentStatusLabel } from "@/lib/orders/fulfillment";
import type { StoredOrder } from "@/lib/orders";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const reference = normalizeOrderReference(asString(body.reference));
  const email = asString(body.email).toLowerCase();
  const mobile = asString(body.mobile).replace(/\D/g, "").slice(-10);

  if (!isValidOrderReference(reference)) {
    return NextResponse.json(
      { ok: false, message: "Enter your order reference (e.g. MD001) from your confirmation email." },
      { status: 400 },
    );
  }
  if (!email && mobile.length !== 10) {
    return NextResponse.json(
      { ok: false, message: "Enter the email or mobile number used at checkout." },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Order lookup is unavailable." }, { status: 503 });
  }

  const lookup = parseOrderReferenceLookup(reference);
  if (!lookup) {
    return NextResponse.json({ ok: false, message: "Invalid order reference." }, { status: 400 });
  }

  let query = supabase
    .from("orders")
    .select(
      "id, order_ref, status, fulfillment_status, shipped_at, tracking_ref, courier_partner, shadowfax_status, shadowfax_reverse_awb, whatsapp_delivery_status, customer_name, email, mobile, subtotal_paise, total_paise, delivery_label, items, created_at, payment_provider",
    );

  if (lookup.kind === "uuid") {
    query = query.eq("id", lookup.value);
  } else if (lookup.kind === "order_ref") {
    query = query.eq("order_ref", lookup.value);
  } else {
    query = query.ilike("id", `${lookup.value}%`);
  }

  const { data, error } = await query.limit(5);

  if (error || !data?.length) {
    return NextResponse.json({
      ok: false,
      message: "No order found for that reference. Check the ref in your confirmation email.",
    });
  }

  const order = data.find((row) =>
    orderMatchesGuestProof(row as StoredOrder, email, mobile),
  ) as StoredOrder | undefined;

  if (!order) {
    return NextResponse.json({
      ok: false,
      message: "Reference not found for that email or mobile. Use the details from checkout.",
    });
  }

  return NextResponse.json({
    ok: true,
    order: {
      id: order.id,
      ref: getOrderReference(order),
      createdAt: order.created_at,
      paymentStatus: orderStatusLabel(order.status, order.payment_provider),
      fulfillmentStatus: fulfillmentStatusLabel(order.fulfillment_status ?? null) ?? "Processing",
      shippedAt: order.shipped_at,
      trackingRef: order.tracking_ref,
      courierPartner: order.courier_partner ?? null,
      courierStatus: order.shadowfax_status ?? null,
      reversePickupAwb: order.shadowfax_reverse_awb ?? null,
      whatsappDelivery: order.whatsapp_delivery_status,
      deliveryLabel: order.delivery_label,
      items: order.items,
      totalPaise: order.total_paise,
      subtotalPaise: order.subtotal_paise,
    },
  });
}
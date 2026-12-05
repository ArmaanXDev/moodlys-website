import { NextResponse } from "next/server";
import { deferServerTask } from "@/lib/defer-server-task";
import { shadowfaxConfig } from "@/lib/config/shadowfax";
import { createAdminClient } from "@/lib/supabase/admin";
import { fulfillmentFromShadowfaxEvent } from "@/lib/shadowfax/webhook-status";
import { notifyOrderShipped } from "@/lib/orders-notify";
import { persistCustomerWhatsappWamid } from "@/lib/orders/persist-whatsapp";
import type { StoredOrder } from "@/lib/orders";
import { isMoodlysOrderRef } from "@/lib/orders/reference";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function webhookAuthorized(request: Request) {
  const secret = shadowfaxConfig().webhookSecret;
  if (!secret) return true;
  return request.headers.get("x-shadowfax-webhook-secret") === secret;
}

export async function POST(request: Request) {
  if (!webhookAuthorized(request)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const awb = asString(body.awb_number) || asString(body.awb);
  const clientOrderId = asString(body.client_order_id);
  const status = asString(body.status);
  const statusId = asString(body.status_id);
  const rawStatus = statusId || status;

  deferServerTask(async () => {
    const supabase = createAdminClient();
    if (!supabase) return;

    let query = supabase
      .from("orders")
      .select(
        "id, order_ref, status, payment_provider, fulfillment_status, shipped_at, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, tracking_ref, shadowfax_status, shadowfax_reverse_awb",
      );

    if (awb) {
      query = query.eq("tracking_ref", awb);
    } else if (clientOrderId) {
      const baseRef = clientOrderId.replace(/-RET$/i, "");
      if (isMoodlysOrderRef(baseRef)) {
        query = query.eq("order_ref", baseRef.toUpperCase());
      } else {
        query = query.eq("id", baseRef);
      }
    } else {
      return;
    }

    const { data } = await query.maybeSingle();
    if (!data) return;

    const order = data as StoredOrder;
    const nextFulfillment = fulfillmentFromShadowfaxEvent(status, statusId);
    const patch: Record<string, string | null> = {
      shadowfax_status: rawStatus || null,
      courier_partner: "shadowfax",
    };

    if (awb && !order.tracking_ref) {
      patch.tracking_ref = awb;
    }
    if (clientOrderId.toUpperCase().endsWith("-RET") && awb) {
      patch.shadowfax_reverse_awb = awb;
    }

    if (nextFulfillment === "shipped" && order.fulfillment_status !== "delivered") {
      patch.fulfillment_status = "shipped";
      if (!order.shipped_at) {
        patch.shipped_at = new Date().toISOString();
      }
    } else if (nextFulfillment === "delivered") {
      patch.fulfillment_status = "delivered";
    } else if (nextFulfillment === "processing" && !order.fulfillment_status) {
      patch.fulfillment_status = "processing";
    }

    await supabase.from("orders").update(patch).eq("id", order.id);

    if (nextFulfillment === "shipped" && order.fulfillment_status !== "shipped" && order.fulfillment_status !== "delivered") {
      try {
        const tracking = awb || order.tracking_ref || undefined;
        const wa = await notifyOrderShipped({ ...order, tracking_ref: tracking ?? null }, tracking);
        if (wa.messageId) {
          await persistCustomerWhatsappWamid(order.id, wa.messageId);
        }
      } catch (err) {
        console.error("Shadowfax webhook ship notify failed:", err);
      }
    }
  });

  return NextResponse.json({ ok: true });
}
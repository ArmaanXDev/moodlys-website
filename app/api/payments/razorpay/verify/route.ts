import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createAuthClient } from "@/lib/supabase/server";
import {
  emailOrderAlert,
  emailOrderConfirmationToCustomer,
  whatsappOrderAlert,
  whatsappOrderConfirmationToCustomer,
} from "@/lib/orders-notify";
import { sendMetaCapiPurchase } from "@/lib/analytics/capi";
import { products } from "@/lib/config/product";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import type { StoredOrder } from "@/lib/orders";
import { getOrderReference } from "@/lib/orders/reference";
import { persistCustomerWhatsappWamid } from "@/lib/orders/persist-whatsapp";
import { deferServerTask } from "@/lib/defer-server-task";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, paid: false, message: "Invalid payment payload." }, { status: 400 });
  }

  const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
  const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";
  const moodlysId = typeof body.moodlys_order_id === "string" ? body.moodlys_order_id : "";

  if (!orderId || !paymentId || !signature || !moodlysId) {
    return NextResponse.json({ ok: false, paid: false, message: "Missing Razorpay fields." }, { status: 400 });
  }

  if (!verifyRazorpaySignature({ orderId, paymentId, signature })) {
    return NextResponse.json(
      {
        ok: false,
        paid: false,
        message: "Payment signature did not match. The order was not marked paid.",
      },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "Database is not connected. Payment may have succeeded at Razorpay but was not recorded here.",
    });
  }

  const { data: existing } = await supabase
    .from("orders")
    .select(
      "id, order_ref, status, payment_provider, user_id, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, razorpay_order_id",
    )
    .eq("id", moodlysId)
    .maybeSingle();

  if (!existing || existing.razorpay_order_id !== orderId) {
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "No matching MOODLYS order for this Razorpay payment.",
    });
  }

  try {
    const authClient = await createAuthClient();
    if (authClient) {
      const {
        data: { user },
      } = await authClient.auth.getUser();
      const orderUserId = existing.user_id as string | null | undefined;
      if (user && orderUserId && orderUserId !== user.id) {
        return NextResponse.json({
          ok: false,
          paid: false,
          message: "This payment does not match your signed-in account.",
        });
      }
    }
  } catch {
    /* continue if session unavailable */
  }

  if (existing.status === "paid") {
    return NextResponse.json({ ok: true, paid: true, message: "This order was already marked paid." });
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: "paid",
      razorpay_payment_id: paymentId,
      payment_provider: "razorpay",
    })
    .eq("id", moodlysId)
    .select(
      "id, order_ref, status, payment_provider, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at",
    )
    .single();

  if (error || !data) {
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "Payment verified, but the database update failed. Check Razorpay dashboard and the orders table.",
    });
  }

  const order = data as StoredOrder;
  try {
    await emailOrderConfirmationToCustomer(order, "paid");
  } catch {
    /* paid confirmation optional */
  }
  try {
    const wa = await whatsappOrderConfirmationToCustomer(order, "paid");
    if (wa.messageId) await persistCustomerWhatsappWamid(order.id, wa.messageId);
  } catch {
    /* paid confirmation optional */
  }
  try {
    await emailOrderAlert(order);
  } catch {
    /* already paid */
  }
  try {
    await whatsappOrderAlert(order);
  } catch {
    /* already paid */
  }

  if (order.total_paise != null) {
    const items = Array.isArray(order.items)
      ? (order.items as { productId?: string }[]).map((item) => item.productId).filter(Boolean)
      : [];
    deferServerTask(async () => {
      await sendMetaCapiPurchase({
        eventId: getOrderReference(order),
        orderId: getOrderReference(order),
        valuePaise: order.total_paise!,
        email: order.email,
        phone: order.mobile,
        contentIds: (items as string[]).map(
          (id) => products.find((entry) => entry.id === id)?.sku ?? id,
        ),
      });
    });
  }

  return NextResponse.json({
    ok: true,
    paid: true,
    id: order.id,
    ref: getOrderReference(order),
    message: "Payment verified. This order is marked paid.",
  });
}

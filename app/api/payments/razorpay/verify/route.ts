import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createAuthClient } from "@/lib/supabase/server";
import { emailOrderAlert, whatsappOrderAlert } from "@/lib/orders-notify";
import { getRazorpay, verifyRazorpaySignature } from "@/lib/razorpay";
import type { StoredOrder } from "@/lib/orders";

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
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "Payment signature did not match. The order was not marked paid.",
    });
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
      "id, status, user_id, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at, razorpay_order_id",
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

  const razorpayClient = getRazorpay();
  if (razorpayClient) {
    try {
      const payment = await razorpayClient.payments.fetch(paymentId);
      const paidAmount = Number(payment.amount);
      const paidCurrency = String(payment.currency || "").toUpperCase();
      const paymentOrderId = String(payment.order_id || "");
      const paymentStatus = String(payment.status || "");
      if (paymentOrderId !== orderId) {
        return NextResponse.json({
          ok: false,
          paid: false,
          message: "Payment does not match this Razorpay order.",
        });
      }
      if (paidCurrency && paidCurrency !== "INR") {
        return NextResponse.json({
          ok: false,
          paid: false,
          message: "Payment currency did not match.",
        });
      }
      if (existing.total_paise != null && paidAmount !== existing.total_paise) {
        return NextResponse.json({
          ok: false,
          paid: false,
          message: "Payment amount did not match this order.",
        });
      }
      if (paymentStatus && paymentStatus !== "captured" && paymentStatus !== "authorized") {
        return NextResponse.json({
          ok: false,
          paid: false,
          message: "Payment is not captured.",
        });
      }
    } catch (error) {
      console.error("Razorpay payment fetch failed:", error);
      return NextResponse.json({
        ok: false,
        paid: false,
        message:
          "Payment signature matched, but the charge could not be confirmed with Razorpay yet. Contact us with your payment ID if money was deducted.",
      });
    }
  }

  const { data, error } = await supabase
    .from("orders")
    .update({
      status: "paid",
      razorpay_payment_id: paymentId,
      payment_provider: "razorpay",
    })
    .eq("id", moodlysId)
    .neq("status", "paid")
    .select(
      "id, status, customer_name, mobile, email, address, city, state, pin, items, bundles, subtotal_paise, savings_paise, delivery_paise, total_paise, delivery_label, free_delivery_applied, created_at",
    )
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "Payment verified, but the database update failed. Check Razorpay dashboard and the orders table.",
    });
  }

  if (!data) {
    const { data: again } = await supabase
      .from("orders")
      .select("id, status")
      .eq("id", moodlysId)
      .maybeSingle();
    if (again?.status === "paid") {
      return NextResponse.json({ ok: true, paid: true, message: "This order was already marked paid." });
    }
    return NextResponse.json({
      ok: false,
      paid: false,
      message: "Payment verified, but the database update failed. Check Razorpay dashboard and the orders table.",
    });
  }

  const order = data as StoredOrder;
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

  return NextResponse.json({
    ok: true,
    paid: true,
    id: order.id,
    message: "Payment verified. This order is marked paid.",
  });
}

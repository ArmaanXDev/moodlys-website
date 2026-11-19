import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { isRazorpayServerReady } from "@/lib/config/payments";

/**
 * Standard Checkout: verify HMAC signature only (no database).
 * MOODLYS checkout uses POST /api/payments/razorpay/verify to mark orders paid.
 */
export async function POST(request: Request) {
  if (!isRazorpayServerReady()) {
    return NextResponse.json({ ok: false, message: "Razorpay is not configured on the server." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON." }, { status: 400 });
  }

  const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id.trim() : "";
  const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id.trim() : "";
  const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature.trim() : "";

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json({ ok: false, message: "Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature." }, { status: 400 });
  }

  if (!verifyRazorpaySignature({ orderId, paymentId, signature })) {
    return NextResponse.json(
      { ok: false, message: "Payment signature did not match. Do not mark as paid." },
      { status: 400 },
    );
  }

  return NextResponse.json({
    ok: true,
    verified: true,
    message: "Payment signature is valid.",
  });
}
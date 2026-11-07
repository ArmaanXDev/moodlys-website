import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendGuestTrackingOtp } from "@/lib/notifications/guest-otp-email";
import {
  clientIpFromRequest,
  consumeRateLimit,
} from "@/lib/security/order-rate-limit";
import {
  createOtpCookie,
  generateOtp,
  guestOtpConfigured,
  hashOtp,
  otpCookieName,
  otpCookieOptions,
} from "@/lib/security/guest-otp";

const GENERIC =
  "If this order matches, we sent a verification code to the email used at checkout.";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const rate = await consumeRateLimit(`guest-otp:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.ok) {
    return NextResponse.json({ ok: false, message: "Please wait and try again." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: GENERIC });
  }

  if (asString(body.website)) {
    return NextResponse.json({ ok: true, message: GENERIC });
  }

  const orderId = asString(body.orderId).toLowerCase();
  const mobile = asString(body.mobile).replace(/\D/g, "").slice(-10);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(orderId)) {
    return NextResponse.json({ ok: true, message: GENERIC });
  }
  if (!/^[6-9]\d{9}$/.test(mobile) || !guestOtpConfigured()) {
    return NextResponse.json({ ok: true, message: GENERIC });
  }

  const perOrder = await consumeRateLimit(`guest-otp-order:${orderId}`, 5, 15 * 60 * 1000);
  if (!perOrder.ok) {
    return NextResponse.json({ ok: false, message: "Please wait and try again." }, { status: 429 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, message: GENERIC });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, email, mobile")
    .eq("id", orderId)
    .maybeSingle();

  const orderMobile = typeof order?.mobile === "string" ? order.mobile.replace(/\D/g, "").slice(-10) : "";
  if (!order || orderMobile !== mobile) {
    return NextResponse.json({ ok: true, message: GENERIC });
  }

  const otp = generateOtp();
  const cookie = createOtpCookie(orderId, otp);

  const { error: otpStoreError } = await supabase.from("order_guest_verifications").insert({
    order_id: orderId,
    mobile,
    otp_hash: hashOtp(otp),
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (otpStoreError) {
    /* table is optional until 004_guest_verification.sql is applied */
  }

  await sendGuestTrackingOtp(String(order.email), otp);

  const response = NextResponse.json({ ok: true, message: GENERIC });
  response.cookies.set(otpCookieName(), cookie, otpCookieOptions);
  return response;
}

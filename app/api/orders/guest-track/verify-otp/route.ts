import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clientIpFromRequest,
  consumeRateLimit,
} from "@/lib/security/order-rate-limit";
import {
  createStatusCookie,
  cookieOptions,
  otpCookieName,
  statusCookieName,
  verifyOtpCookie,
} from "@/lib/security/guest-otp";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const rate = await consumeRateLimit(`guest-verify:${ip}`, 15, 15 * 60 * 1000);
  if (!rate.ok) {
    return NextResponse.json({ ok: false, message: "Please wait and try again." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "That code could not be verified." });
  }

  const orderId = asString(body.orderId).toLowerCase();
  const otp = asString(body.otp).replace(/\D/g, "");
  const jar = await cookies();
  const result = verifyOtpCookie(jar.get(otpCookieName())?.value, orderId, otp);

  if (!result.ok) {
    const response = NextResponse.json({ ok: false, message: "That code could not be verified." });
    if ("nextCookie" in result && result.nextCookie) {
      response.cookies.set(otpCookieName(), result.nextCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 10 * 60,
      });
    }
    return response;
  }

  const response = NextResponse.json({ ok: true, message: "Order status unlocked." });
  response.cookies.set(statusCookieName(), createStatusCookie(orderId), cookieOptions);
  response.cookies.set(otpCookieName(), "", { ...cookieOptions, maxAge: 0 });
  return response;
}

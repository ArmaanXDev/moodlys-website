import crypto from "crypto";

const OTP_COOKIE = "moodlys_guest_otp";
const STATUS_COOKIE = "moodlys_guest_track";
const OTP_TTL_MS = 10 * 60 * 1000;
const STATUS_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function signingSecret() {
  return (
    process.env.GUEST_TRACK_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    ""
  );
}

export function guestOtpConfigured() {
  return Boolean(signingSecret());
}

function sign(payload: string) {
  const secret = signingSecret();
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function encode(data: Record<string, string | number>) {
  const payload = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decode<T>(value: string | undefined): T | null {
  if (!value || !signingSecret()) return null;
  const [payload, mac] = value.split(".");
  if (!payload || !mac) return null;
  const expected = sign(payload);
  try {
    if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function hashOtp(otp: string) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

export function otpCookieName() {
  return OTP_COOKIE;
}

export function statusCookieName() {
  return STATUS_COOKIE;
}

export function createOtpCookie(orderId: string, otp: string) {
  const now = Date.now();
  return encode({
    o: orderId,
    h: hashOtp(otp),
    e: now + OTP_TTL_MS,
    a: 0,
  });
}

export function verifyOtpCookie(cookieValue: string | undefined, orderId: string, otp: string) {
  const data = decode<{ o: string; h: string; e: number; a: number }>(cookieValue);
  if (!data) return { ok: false as const, reason: "invalid" as const };
  if (data.o !== orderId) return { ok: false as const, reason: "mismatch" as const };
  if (Date.now() > data.e) return { ok: false as const, reason: "expired" as const };
  if (data.a >= MAX_ATTEMPTS) return { ok: false as const, reason: "locked" as const };
  const match = crypto.timingSafeEqual(Buffer.from(data.h), Buffer.from(hashOtp(otp)));
  if (!match) {
    return {
      ok: false as const,
      reason: "wrong" as const,
      nextCookie: encode({ ...data, a: data.a + 1 }),
    };
  }
  return { ok: true as const };
}

export function createStatusCookie(orderId: string) {
  return encode({ o: orderId, e: Date.now() + STATUS_TTL_MS });
}

export function readStatusCookie(cookieValue: string | undefined) {
  const data = decode<{ o: string; e: number }>(cookieValue);
  if (!data || Date.now() > data.e) return null;
  return data.o;
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: Math.floor(STATUS_TTL_MS / 1000),
};

export const otpCookieOptions = {
  ...cookieOptions,
  maxAge: Math.floor(OTP_TTL_MS / 1000),
};

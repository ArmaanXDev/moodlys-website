import { type NextRequest, NextResponse } from "next/server";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function getCanonicalSiteHost() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  let host = "www.moodlys.com";
  if (fromEnv) {
    try {
      host = new URL(fromEnv).hostname;
    } catch {
      /* use default */
    }
  }
  if (host === "moodlys.com") {
    host = "www.moodlys.com";
  }
  return host;
}

export function getCanonicalSiteOrigin() {
  return `https://${getCanonicalSiteHost()}`;
}

/**
 * In production, send *.vercel.app and other non-canonical hosts to the live domain
 * so Razorpay, OAuth, and cookies stay on www.moodlys.com.
 */
export function redirectToCanonicalHost(request: NextRequest): NextResponse | null {
  if (process.env.VERCEL_ENV !== "production") {
    return null;
  }

  const hostHeader = request.headers.get("host") ?? "";
  const host = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  if (!host || LOCAL_HOSTS.has(host)) {
    return null;
  }

  const canonical = getCanonicalSiteHost().toLowerCase();
  if (host === canonical) {
    return null;
  }

  const target = request.nextUrl.clone();
  target.protocol = "https:";
  target.host = canonical;
  return NextResponse.redirect(target, 308);
}

import { type NextRequest, NextResponse } from "next/server";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LIVE_SITE_HOST = "www.moodlys.com";

function normalizeMoodlysHost(hostname: string) {
  const host = hostname.toLowerCase();
  if (host === "moodlys.com" || host === LIVE_SITE_HOST) {
    return LIVE_SITE_HOST;
  }
  return host;
}

function isVercelDeploymentHost(hostname: string) {
  const host = hostname.toLowerCase();
  return host.endsWith(".vercel.app") || host === "vercel.app";
}

export function getCanonicalSiteHost() {
  if (process.env.VERCEL_ENV === "production") {
    const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim().toLowerCase();
    if (vercelProduction?.includes("moodlys.com")) {
      return normalizeMoodlysHost(vercelProduction.split(":")[0] ?? LIVE_SITE_HOST);
    }
    return LIVE_SITE_HOST;
  }

  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    try {
      const host = new URL(fromEnv).hostname;
      if (!isVercelDeploymentHost(host)) {
        return normalizeMoodlysHost(host);
      }
    } catch {
      /* use default */
    }
  }

  return LIVE_SITE_HOST;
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

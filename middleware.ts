import { type NextRequest, NextResponse } from "next/server";
import { redirectToCanonicalHost } from "@/lib/middleware/canonical-host";
import { redirectOAuthCodeToCallback } from "@/lib/supabase/oauth-code-redirect";
import { updateSession } from "@/lib/supabase/middleware";
import { needsSupabaseSessionRefresh } from "@/lib/supabase/session-paths";

export async function middleware(request: NextRequest) {
  const canonicalRedirect = redirectToCanonicalHost(request);
  if (canonicalRedirect) {
    return canonicalRedirect;
  }

  const oauthRedirect = redirectOAuthCodeToCallback(request);
  if (oauthRedirect) {
    return oauthRedirect;
  }

  if (needsSupabaseSessionRefresh(request.nextUrl.pathname)) {
    return updateSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Skip the middleware entirely for static assets and media. Anything matching
     * here would pay edge-invocation cost on every image/font/video request.
     */
    {
      source:
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|woff|woff2|ttf|otf)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

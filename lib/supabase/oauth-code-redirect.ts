import { type NextRequest, NextResponse } from "next/server";

/** Supabase OAuth sometimes lands on /?code= — forward to callback on any path. */
export function redirectOAuthCodeToCallback(request: NextRequest): NextResponse | null {
  const code = request.nextUrl.searchParams.get("code");
  if (!code || request.nextUrl.pathname === "/auth/callback") {
    return null;
  }
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = "/auth/callback";
  if (!redirectUrl.searchParams.get("next")) {
    redirectUrl.searchParams.set("next", "/account");
  }
  return NextResponse.redirect(redirectUrl);
}

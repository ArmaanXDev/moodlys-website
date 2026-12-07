/** Routes that need Supabase cookie refresh / getUser in middleware. */
export function needsSupabaseSessionRefresh(pathname: string) {
  // OAuth handshake stores PKCE verifier in cookies; refresh here can clear it before exchange.
  if (pathname === "/auth/oauth" || pathname === "/auth/callback") {
    return false;
  }
  if (pathname === "/api/whatsapp/webhook") return false;

  /**
   * Marketing and content routes are fully static and never read the session,
   * so they skip the Supabase round-trip in middleware. Only routes that gate on
   * auth or exchange a token are included — keep this list tight, since every
   * addition means an auth call before the response can start streaming.
   */
  if (pathname.startsWith("/api/")) {
    return (
      pathname === "/api/orders" ||
      pathname === "/api/payments/razorpay/verify"
    );
  }

  return (
    pathname === "/login" ||
    pathname === "/account" ||
    pathname === "/track-order" ||
    pathname.startsWith("/account/") ||
    pathname.startsWith("/track-order/")
  );
}

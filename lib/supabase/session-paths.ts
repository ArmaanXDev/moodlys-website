/** Routes that need Supabase cookie refresh / getUser in middleware. */
export function needsSupabaseSessionRefresh(pathname: string) {
  // OAuth handshake stores PKCE verifier in cookies; refresh here can clear it before exchange.
  if (pathname === "/auth/oauth" || pathname === "/auth/callback") {
    return false;
  }
  if (pathname === "/api/whatsapp/webhook") return false;
  if (pathname.startsWith("/api/")) return true;
  return pathname === "/login" || pathname === "/account" || pathname === "/track-order";
}

/** Routes that need Supabase cookie refresh / getUser in middleware. */
export function needsSupabaseSessionRefresh(pathname: string) {
  if (pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/auth/")) return true;
  return (
    pathname === "/login" ||
    pathname === "/account" ||
    pathname === "/checkout" ||
    pathname === "/track-order"
  );
}

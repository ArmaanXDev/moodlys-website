/**
 * Supabase environment resolution.
 *
 * Two different pairs are involved and mixing them up causes silent failures:
 *
 *   NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
 *     Browser-auth pair. Must be NEXT_PUBLIC_ because the browser SDK needs them.
 *
 *   SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 *     Server-only pair for the orders database. Never exposed to the browser.
 *
 * The public auth pair is deliberately NOT allowed to fall back to the
 * server-only URL. Doing so meant `createBrowserClient` could receive a URL only
 * the server could see — in the browser it resolved to `undefined`, so auth
 * failed with a confusing error instead of being cleanly "not configured".
 */

/** Public auth URL. Only the NEXT_PUBLIC_ variable is valid here. */
export function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
}

export function getSupabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";
}

/** True only when the *browser-safe* auth pair is present. */
export function isSupabaseAuthConfigured() {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

/**
 * Server-only orders database URL. Falls back to the public URL (same project)
 * so a single project only needs the service-role key added.
 */
export function getSupabaseAdminUrl() {
  return (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ""
  );
}

export function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
}

export function isSupabaseAdminConfigured() {
  return Boolean(getSupabaseAdminUrl() && getSupabaseServiceRoleKey());
}

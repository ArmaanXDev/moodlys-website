import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseAdminUrl,
  getSupabaseServiceRoleKey,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/env";

export function isOrdersDatabaseConfigured() {
  return isSupabaseAdminConfigured();
}

export function createAdminClient(): SupabaseClient | null {
  const url = getSupabaseAdminUrl();
  const key = getSupabaseServiceRoleKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

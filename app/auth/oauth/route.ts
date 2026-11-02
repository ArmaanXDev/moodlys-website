import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import type { CookieOptions } from "@supabase/ssr";
import { resolveAuthOrigin } from "@/lib/auth/request-origin";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

const providers = new Set(["google", "apple", "facebook"]);

type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = resolveAuthOrigin(new URL(request.url).origin);
  const provider = searchParams.get("provider") ?? "";
  const nextParam = searchParams.get("next") ?? "/account";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

  if (!providers.has(provider)) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback&msg=invalid_provider`);
  }

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  if (!url || !key) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback&msg=supabase_not_configured`);
  }

  const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const pendingCookies: CookieToSet[] = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        pendingCookies.push(...cookiesToSet);
      },
    },
  });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as "google" | "apple" | "facebook",
    options: {
      redirectTo: callbackUrl,
    },
  });

  if (error || !data.url) {
    const msg = error?.message ?? "oauth_start_failed";
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback&msg=${encodeURIComponent(msg.slice(0, 240))}`,
    );
  }

  const response = NextResponse.redirect(data.url);
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}

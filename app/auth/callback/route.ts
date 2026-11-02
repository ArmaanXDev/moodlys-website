import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { resolveAuthOrigin } from "@/lib/auth/request-origin";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const { searchParams } = requestUrl;
  const origin = resolveAuthOrigin(requestUrl.origin);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/account";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

  const oauthError = searchParams.get("error");
  const oauthDescription = searchParams.get("error_description");
  if (oauthError) {
    const msg = oauthDescription || oauthError;
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback&msg=${encodeURIComponent(msg.slice(0, 240))}`,
    );
  }

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  if (!code || !url || !key) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback&msg=missing_code`);
  }

  const redirectUrl = `${origin}${next}`;
  const response = NextResponse.redirect(redirectUrl);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("auth callback exchangeCodeForSession:", error.message);
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback&msg=${encodeURIComponent(error.message.slice(0, 240))}`,
    );
  }

  return response;
}

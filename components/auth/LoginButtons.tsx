"use client";

import Link from "next/link";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import { siteConfig } from "@/lib/config/site";
import { GoogleIcon } from "@/components/auth/OAuthProviderIcons";

const buttonClass =
  "relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-3 border border-cocoa/20 bg-white/80 px-6 py-3 text-sm tracking-[0.14em] uppercase text-cocoa transition-colors duration-200 hover:border-cocoa hover:bg-beige/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

type LoginButtonsProps = {
  redirectTo?: string;
};

export function LoginButtons({ redirectTo = "/account" }: LoginButtonsProps) {
  if (!isSupabaseAuthConfigured()) {
    return (
      <p className="text-sm leading-7 text-ink/70">
        Sign-in is not configured yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then enable Google in the Supabase dashboard.
      </p>
    );
  }

  const next = redirectTo.startsWith("/") ? redirectTo : "/account";
  const path = `/auth/oauth?provider=google&next=${encodeURIComponent(next)}`;

  const href = (() => {
    try {
      const base = new URL(siteConfig.url);
      if (base.hostname.includes("moodlys.com")) {
        return `${base.origin}${path}`;
      }
    } catch {
      /* relative path */
    }
    return path;
  })();

  return (
    <div className="relative z-10">
      <Link href={href} className={buttonClass}>
        <GoogleIcon size={22} />
        Continue with Google
      </Link>
    </div>
  );
}

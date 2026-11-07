"use client";

import Link from "next/link";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import { GoogleIcon } from "@/components/auth/OAuthProviderIcons";

const buttonClass =
  "relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-3 border border-cocoa/20 bg-cream px-6 py-3 text-sm tracking-[0.14em] uppercase text-cocoa transition-colors duration-premium hover:border-cocoa hover:bg-beige/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

type LoginButtonsProps = {
  redirectTo?: string;
};

export function LoginButtons({ redirectTo = "/account" }: LoginButtonsProps) {
  if (!isSupabaseAuthConfigured()) {
    return (
      <p className="text-sm leading-7 text-ink/70">
        Google sign-in is not configured on this environment yet. You can still shop and check out as
        a guest.
      </p>
    );
  }

  const next = redirectTo.startsWith("/") ? redirectTo : "/account";
  const href = `/auth/oauth?provider=google&next=${encodeURIComponent(next)}`;

  return (
    <div className="relative z-10">
      <Link href={href} className={buttonClass} prefetch={false}>
        <GoogleIcon size={22} />
        Continue with Google
      </Link>
    </div>
  );
}

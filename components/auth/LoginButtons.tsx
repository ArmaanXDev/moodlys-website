"use client";

import Link from "next/link";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import { siteConfig } from "@/lib/config/site";
import { AppleIcon, FacebookIcon, GoogleIcon } from "@/components/auth/OAuthProviderIcons";

type Provider = "google" | "apple" | "facebook";

const providers: {
  id: Provider;
  label: string;
  Icon: typeof GoogleIcon;
}[] = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "apple", label: "Continue with Apple", Icon: AppleIcon },
  { id: "facebook", label: "Continue with Facebook", Icon: FacebookIcon },
];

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
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then enable Google, Apple, and Facebook in the
        Supabase dashboard.
      </p>
    );
  }

  const next = redirectTo.startsWith("/") ? redirectTo : "/account";

  const oauthPath = (provider: Provider) =>
    `/auth/oauth?provider=${provider}&next=${encodeURIComponent(next)}`;

  const oauthHref = (provider: Provider) => {
    const path = oauthPath(provider);
    try {
      const base = new URL(siteConfig.url);
      if (base.hostname.includes("moodlys.com")) {
        return `${base.origin}${path}`;
      }
    } catch {
      /* relative path */
    }
    return path;
  };

  return (
    <div className="relative z-10 space-y-3">
      {providers.map(({ id, label, Icon }) => (
        <Link
          key={id}
          href={oauthHref(id)}
          className={buttonClass}
        >
          <Icon size={22} className={id === "apple" ? "text-cocoa" : undefined} />
          {label}
        </Link>
      ))}
    </div>
  );
}

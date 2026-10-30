"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import { Button } from "@/components/ui/Button";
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

type LoginButtonsProps = {
  redirectTo?: string;
};

export function LoginButtons({ redirectTo = "/account" }: LoginButtonsProps) {
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseAuthConfigured()) {
    return (
      <p className="text-sm leading-7 text-ink/70">
        Sign-in is not configured yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then enable Google, Apple, and Facebook in the
        Supabase dashboard.
      </p>
    );
  }

  async function signIn(provider: Provider) {
    setError(null);
    setLoading(provider);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const next = redirectTo.startsWith("/") ? redirectTo : "/account";
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setLoading(null);
      }
    } catch {
      setError("Could not start sign-in. Try again.");
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      {providers.map(({ id, label, Icon }) => (
        <Button
          key={id}
          type="button"
          variant="secondary"
          className="min-h-11 w-full justify-center gap-3 border-cocoa/20 bg-white/80 text-cocoa hover:bg-beige/80"
          disabled={loading !== null}
          onClick={() => signIn(id)}
        >
          <Icon size={22} className={id === "apple" ? "text-cocoa" : undefined} />
          {loading === id ? "Redirecting…" : label}
        </Button>
      ))}
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

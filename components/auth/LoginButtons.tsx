"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import { Button } from "@/components/ui/Button";

type Provider = "google" | "apple" | "facebook";

const providers: { id: Provider; label: string }[] = [
  { id: "google", label: "Continue with Google" },
  { id: "apple", label: "Continue with Apple" },
  { id: "facebook", label: "Continue with Facebook" },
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
      {providers.map(({ id, label }) => (
        <Button
          key={id}
          type="button"
          variant="secondary"
          className="min-h-11 w-full justify-center border-cocoa/20 bg-white/80 text-cocoa hover:bg-beige/80"
          disabled={loading !== null}
          onClick={() => signIn(id)}
        >
          {loading === id ? "Redirecting…" : label}
        </Button>
      ))}
      <p className="border border-cocoa/10 bg-beige/40 px-4 py-3 text-sm leading-6 text-ink/55">
        Phone sign-in is coming soon after SMS is configured in Supabase.
      </p>
      {error ? (
        <p className="text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

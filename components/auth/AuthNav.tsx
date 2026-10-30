"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import type { User } from "@supabase/supabase-js";

export function AuthNav({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseAuthConfigured()) {
      setReady(true);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!isSupabaseAuthConfigured()) return null;

  const href = user ? "/account" : "/login";
  const label = user ? "Account" : "Sign in";
  const className = mobile
    ? "border-b border-cream/10 py-4 font-display text-3xl text-cream"
    : `whitespace-nowrap text-[11px] tracking-[0.14em] uppercase transition-colors xl:text-xs text-ink/60 hover:text-cocoa`;

  if (!ready && !mobile) {
    return (
      <span className="hidden whitespace-nowrap text-[11px] tracking-[0.14em] uppercase text-ink/30 lg:inline xl:text-xs">
        ···
      </span>
    );
  }

  return (
    <Link href={href} className={mobile ? className : `hidden lg:inline ${className}`} onClick={onNavigate}>
      {label}
    </Link>
  );
}

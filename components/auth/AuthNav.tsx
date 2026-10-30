"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const iconLinkClass =
  "relative flex h-11 w-11 shrink-0 items-center justify-center text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function AuthNav() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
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
  const ariaLabel = user ? "Your account" : "Sign in";

  return (
    <Link
      href={href}
      className={`${iconLinkClass} ${!ready ? "opacity-40" : ""}`}
      aria-label={ariaLabel}
    >
      <User size={20} strokeWidth={1.75} />
    </Link>
  );
}

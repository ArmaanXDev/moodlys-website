"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const linkClass =
  "group relative flex h-11 max-w-[min(100%,14rem)] shrink-0 items-center gap-1.5 rounded-sm px-0.5 text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:gap-2.5 sm:px-1.5";

export function AuthNav() {
  const router = useRouter();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseAuthConfigured()) {
      setReady(true);
      return;
    }
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setReady(true);
    });

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user);
      setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        router.refresh();
      }
    });
    return () => subscription.unsubscribe();
  }, [router]);

  if (!isSupabaseAuthConfigured()) return null;

  const href = user ? "/account" : "/login";
  const firstName = user ? getUserFirstName(user) : null;
  const subline = user && firstName ? firstName : "Sign in";

  return (
    <Link
      href={href}
      className={`${linkClass} ${!ready ? "opacity-40" : ""}`}
      aria-label={user ? `Welcome, ${firstName}. Your account` : "Welcome. Sign in"}
      title={user ? `Welcome, ${firstName}` : "Welcome — sign in"}
    >
      {ready ? (
        <span className="flex min-w-0 flex-col items-end text-right leading-tight">
          <span className="text-[9px] uppercase tracking-[0.16em] text-gold sm:text-[10px] sm:tracking-[0.2em]">
            Welcome
          </span>
          <span className="max-w-[4.5rem] truncate font-sans text-[10px] text-cocoa sm:max-w-[8.5rem] sm:text-xs md:max-w-[10rem] md:text-sm">
            {subline}
          </span>
        </span>
      ) : null}
      <User size={20} strokeWidth={1.75} className="shrink-0" />
    </Link>
  );
}

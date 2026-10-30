"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const iconLinkClass =
  "flex h-11 w-11 shrink-0 items-center justify-center text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function AuthNav() {
  const router = useRouter();
  const [user, setUser] = useState<SupabaseUser | null>(null);

  useEffect(() => {
    if (!isSupabaseAuthConfigured()) return;
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        router.refresh();
      }
    });
    return () => subscription.unsubscribe();
  }, [router]);

  const href = user ? "/account" : "/login";

  return (
    <Link href={href} className={iconLinkClass} aria-label={user ? "Your account" : "Sign in"}>
      <User size={20} strokeWidth={1.75} />
    </Link>
  );
}

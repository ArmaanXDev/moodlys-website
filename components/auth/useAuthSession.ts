"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";

export function useAuthSession() {
  const [signedIn, setSignedIn] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseAuthConfigured()) {
      setReady(true);
      return;
    }
    const supabase = createClient();
    const applySession = (user: User | null | undefined) => {
      setSignedIn(Boolean(user));
      setDisplayName(user ? getUserFirstName(user) : null);
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      applySession(session?.user);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  return { signedIn, displayName, ready };
}

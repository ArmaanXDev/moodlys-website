"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";

export function useAuthSession() {
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseAuthConfigured()) {
      setReady(true);
      return;
    }
    const supabase = createClient();
    const applyUser = (user: { email?: string; user_metadata?: Record<string, unknown> } | null) => {
      setSignedIn(Boolean(user));
      setEmail(user?.email ?? "");
      const meta = user?.user_metadata ?? {};
      const name =
        (typeof meta.full_name === "string" && meta.full_name) ||
        (typeof meta.name === "string" && meta.name) ||
        "";
      setFullName(name);
    };
    supabase.auth.getSession().then(({ data: { session } }) => {
      applyUser(session?.user ?? null);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return { signedIn, ready, email, fullName };
}

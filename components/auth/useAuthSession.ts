"use client";

import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { getUserFirstName } from "@/lib/auth/display-name";
import { isSupabaseAuthConfigured } from "@/lib/supabase/env";

/**
 * One shared auth session for the whole app.
 *
 * The Supabase browser SDK is ~57 kB gzipped. It used to sit in a shared chunk on
 * every route (including static marketing pages and the 404) because each component
 * that needed the session imported `createClient` at module scope.
 *
 * Here it is imported dynamically and only when a session cookie actually exists,
 * so signed-out visitors — the vast majority of traffic — download none of it.
 */

type AuthState = {
  signedIn: boolean;
  displayName: string | null;
  ready: boolean;
};

const INITIAL_STATE: AuthState = { signedIn: false, displayName: null, ready: false };

let state: AuthState = INITIAL_STATE;
let started = false;
let subscribed = false;
const listeners = new Set<() => void>();

function publish(next: AuthState) {
  state = next;
  for (const listener of listeners) listener();
}

function applyUser(user: User | null | undefined) {
  publish({
    signedIn: Boolean(user),
    displayName: user ? getUserFirstName(user) : null,
    ready: true,
  });
}

/**
 * Supabase SSR keeps the session in `sb-<project-ref>-auth-token` cookies
 * (chunked as `.0`, `.1`, …). Checking for it lets us skip loading the SDK entirely.
 */
function hasSessionCookie() {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((entry) => {
    const name = entry.split("=")[0]?.trim() ?? "";
    return name.startsWith("sb-") && name.includes("-auth-token");
  });
}

function start() {
  if (started) return;
  started = true;

  if (!isSupabaseAuthConfigured() || !hasSessionCookie()) {
    publish({ ...state, ready: true });
    return;
  }

  void (async () => {
    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      applyUser(session?.user);

      if (!subscribed) {
        subscribed = true;
        supabase.auth.onAuthStateChange((_event, nextSession) => {
          applyUser(nextSession?.user);
        });
      }
    } catch {
      publish({ ...state, ready: true });
    }
  })();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return INITIAL_STATE;
}

export function useAuthSession() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

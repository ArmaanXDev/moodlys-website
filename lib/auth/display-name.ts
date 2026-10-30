import type { User } from "@supabase/supabase-js";

function pickName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** First name or email local-part for greetings. */
export function getUserFirstName(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const identity = user.identities?.[0]?.identity_data as Record<string, unknown> | undefined;

  for (const value of [
    meta?.given_name,
    meta?.full_name,
    meta?.name,
    identity?.given_name,
    identity?.full_name,
    identity?.name,
  ]) {
    const name = pickName(value);
    if (name) {
      const first = name.split(/\s+/)[0];
      if (first) return first;
    }
  }

  if (user.email) {
    const local = user.email.split("@")[0]?.trim();
    if (local) return local;
  }

  return "there";
}

/** Full display name for account headings. */
export function getUserDisplayName(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const identity = user.identities?.[0]?.identity_data as Record<string, unknown> | undefined;

  for (const value of [
    meta?.full_name,
    meta?.name,
    identity?.full_name,
    identity?.name,
    meta?.given_name,
    identity?.given_name,
  ]) {
    const name = pickName(value);
    if (name) return name;
  }

  if (user.email) return user.email;
  return "MOODLYS customer";
}

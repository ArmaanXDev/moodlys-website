"use client";

import Link from "next/link";
import { useAuthSession } from "@/components/auth/useAuthSession";

/** Client welcome link so SiteChrome stays client-only (no server Supabase in layout tree). */
export function HeaderWelcomeSlot() {
  const { signedIn, displayName } = useAuthSession();
  const href = signedIn ? "/account" : "/login";
  const subline = signedIn && displayName ? displayName : "Sign in";

  return (
    <Link
      href={href}
      className="flex min-w-0 max-w-[5.25rem] flex-col items-end leading-tight sm:max-w-[8rem] md:max-w-[10rem]"
    >
      <span className="text-[10px] uppercase tracking-[0.18em] text-gold sm:text-[11px] sm:tracking-[0.2em]">
        Welcome
      </span>
      <span className="truncate font-sans text-[11px] text-cocoa sm:text-xs md:text-sm">{subline}</span>
    </Link>
  );
}
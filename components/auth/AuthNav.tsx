"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { useAuthSession } from "@/components/auth/useAuthSession";

const iconLinkClass =
  "flex h-11 w-11 shrink-0 items-center justify-center text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function AuthNav() {
  // Shares one Supabase client + listener with the header greeting (see useAuthSession).
  const { signedIn } = useAuthSession();
  const href = signedIn ? "/account" : "/login";

  return (
    <Link href={href} className={iconLinkClass} aria-label={signedIn ? "Your account" : "Sign in"}>
      <User size={20} strokeWidth={1.75} />
    </Link>
  );
}

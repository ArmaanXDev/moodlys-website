import Link from "next/link";
import { getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";

export async function HeaderWelcome() {
  const supabase = await createClient();
  let href = "/login";
  let subline = "Sign in";

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      href = "/account";
      subline = getUserFirstName(user);
    }
  }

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

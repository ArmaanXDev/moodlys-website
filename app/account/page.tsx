import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
import { ButtonLink } from "@/components/ui/Button";
import { getUserDisplayName, getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";
import type { OrderRow } from "@/lib/orders/display";

export const metadata: Metadata = {
  title: "Your account",
  description: `Your ${siteConfig.name} orders and account.`,
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login?next=/account");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?next=/account");
  }

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, created_at, status, customer_name, subtotal_paise, total_paise, delivery_label, items",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const displayName = getUserDisplayName(user);
  const firstName = getUserFirstName(user);

  return (
    <div className="container-wide section-pad pt-10 sm:pt-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Account</p>
          <p className="mt-3 text-sm text-gold">Welcome back, {firstName}</p>
          <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">{displayName}</h1>
          {user.email ? <p className="mt-2 text-sm text-ink/60">{user.email}</p> : null}
          <p className="mt-4 max-w-xl text-sm leading-7 text-ink/65">
            Orders you place while signed in with Google appear below. Guest orders stay on the
            confirmation screen and guest tracking page.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:items-end">
          <ButtonLink href="/shop" variant="gold">
            Shop again
          </ButtonLink>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="min-h-11 border border-cocoa/20 px-5 text-xs uppercase tracking-[0.14em] text-cocoa transition-colors duration-premium hover:bg-beige/60"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl text-cocoa">Your orders</h2>
          <Link
            href="/track-order"
            className="text-[11px] uppercase tracking-[0.14em] text-cocoa underline decoration-gold underline-offset-4"
          >
            Track order
          </Link>
        </div>
        <OrderHistoryList orders={(orders ?? []) as OrderRow[]} />
      </section>
    </div>
  );
}

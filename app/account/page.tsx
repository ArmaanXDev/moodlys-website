import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
import { getUserDisplayName, getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";
import type { OrderRow } from "@/lib/orders/display";
import { Reveal } from "@/components/ui/Reveal";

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
      "id, order_ref, created_at, status, payment_provider, fulfillment_status, customer_name, subtotal_paise, total_paise, delivery_label, items",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const displayName = getUserDisplayName(user);
  const firstName = getUserFirstName(user);

  return (
    <div className="container-wide py-16 sm:py-24">
      <Reveal>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Account</p>
          <p className="mt-3 text-sm text-gold">Welcome back, {firstName}</p>
          <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">{displayName}</h1>
          {user.email ? <p className="mt-2 text-sm text-ink/60">{user.email}</p> : null}
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="min-h-11 border border-cocoa/20 px-5 text-xs uppercase tracking-[0.14em] text-cocoa transition-colors hover:bg-beige/60"
          >
            Sign out
          </button>
        </form>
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
        <p className="mt-2 max-w-2xl text-sm leading-7 text-ink/60">
          Orders you place while signed in appear here with payment status and delivery details.
        </p>
        <OrderHistoryList orders={(orders ?? []) as OrderRow[]} />
      </section>
      </Reveal>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
import { TrackOrderGuest } from "@/components/track-order/TrackOrderGuest";
import { getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";
import type { OrderRow } from "@/lib/orders/display";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Track your order",
  description: `View order status for your ${siteConfig.name} purchases.`,
  robots: { index: false, follow: false },
};

export default async function TrackOrderPage() {
  const supabase = await createClient();
  let user = null;
  let orders: OrderRow[] | null = null;

  if (supabase) {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    user = authUser;
    if (user) {
      const { data } = await supabase
        .from("orders")
        .select(
          "id, order_ref, created_at, status, payment_provider, fulfillment_status, subtotal_paise, total_paise, delivery_label, items",
        )
        .order("created_at", { ascending: false })
        .limit(50);
      orders = (data ?? []) as OrderRow[];
    }
  }

  const firstName = user ? getUserFirstName(user) : null;

  return (
    <div className="container-wide py-16 sm:py-24">
      <Reveal>
        <p className="eyebrow">Orders</p>
        {firstName ? <p className="mt-3 text-sm text-gold">Welcome back, {firstName}</p> : null}
        <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Track your order</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/70">
          <span className="font-medium text-cocoa">Guest tracking</span> — no login required. Enter your
          MD### reference plus checkout email or mobile below.{" "}
          <Link href="/login?next=/track-order" className="text-gold underline underline-offset-4">
            Optional: sign in
          </Link>{" "}
          to see all orders on your account. Need help?{" "}
          <Link href="/contact" className="text-cocoa underline decoration-gold underline-offset-4">
            Contact us
          </Link>
          .
        </p>

        <TrackOrderGuest />

        {user && orders ? (
          <section className="mt-14">
            <h2 className="font-display text-2xl text-cocoa">Your account orders</h2>
            <OrderHistoryList orders={orders} />
          </section>
        ) : null}

        <p className="mt-8 text-sm text-ink/55">
          {user ? (
            <Link href="/account" className="text-cocoa underline-offset-2 hover:underline">
              Account settings
            </Link>
          ) : null}
          {user ? " · " : null}
          <Link href="/product/study-survivor" className="text-cocoa underline-offset-2 hover:underline">
            Shop again
          </Link>
        </p>
      </Reveal>
    </div>
  );
}
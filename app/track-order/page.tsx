import type { Metadata } from "next";
import Link from "next/link";
import { GuestTrackForm } from "@/components/account/GuestTrackForm";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
import { getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";
import type { OrderRow } from "@/lib/orders/display";

export const metadata: Metadata = {
  title: "Track your order",
  description: `View order status for your ${siteConfig.name} purchases.`,
  robots: { index: false, follow: false },
};

export default async function TrackOrderPage() {
  const supabase = await createClient();
  const user = supabase
    ? (await supabase.auth.getUser()).data.user
    : null;

  if (user && supabase) {
    const { data: orders } = await supabase
      .from("orders")
      .select(
        "id, created_at, status, customer_name, subtotal_paise, total_paise, delivery_label, items",
      )
      .order("created_at", { ascending: false })
      .limit(50);
    const firstName = getUserFirstName(user);

    return (
      <div className="container-wide section-pad pt-10 sm:pt-16">
        <p className="eyebrow">Orders</p>
        <p className="mt-3 text-sm text-gold">Welcome back, {firstName}</p>
        <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Track your order</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/70">
          Signed-in orders show payment status and delivery details. Guest orders use the form below
          with your full order ID.
        </p>
        <section className="mt-10">
          <OrderHistoryList orders={(orders ?? []) as OrderRow[]} />
        </section>
        <GuestTrackForm />
        <p className="mt-8 text-sm text-ink/55">
          <Link href="/account" className="text-cocoa underline decoration-gold underline-offset-4">
            Account
          </Link>
          {" · "}
          <Link href="/shop" className="text-cocoa underline decoration-gold underline-offset-4">
            Shop again
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container-wide section-pad pt-10 sm:pt-16">
      <p className="eyebrow">Orders</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Track your order</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/70">
        Guest checkout stays available. Enter the full order ID from your confirmation and the
        mobile number used at checkout. A code is emailed to the address on that order. Signed-in
        Google customers can also{" "}
        <Link href="/login?next=/track-order" className="text-cocoa underline decoration-gold underline-offset-4">
          sign in
        </Link>{" "}
        to see account history. Need help?{" "}
        <Link href="/contact" className="text-cocoa underline decoration-gold underline-offset-4">
          Contact us
        </Link>
        .
      </p>
      <GuestTrackForm />
    </div>
  );
}

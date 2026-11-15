import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderHistoryList } from "@/components/account/OrderHistoryList";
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
  if (!supabase) {
    redirect("/login?next=/track-order");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?next=/track-order");
  }

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, created_at, status, customer_name, subtotal_paise, total_paise, delivery_label, items",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const firstName = getUserFirstName(user);

  return (
    <div className="container-wide py-16 sm:py-24">
      <Reveal>
      <p className="eyebrow">Orders</p>
      <p className="mt-3 text-sm text-gold">Welcome back, {firstName}</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3rem)] text-cocoa">Track your order</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/70">
        Signed-in orders show payment status and delivery details. Need help?{" "}
        <Link href="/contact" className="text-cocoa underline decoration-gold underline-offset-4">
          Contact us
        </Link>
        .
      </p>

      <section className="mt-10">
        <OrderHistoryList orders={(orders ?? []) as OrderRow[]} />
      </section>

      <p className="mt-8 text-sm text-ink/55">
        <Link href="/account" className="text-cocoa underline-offset-2 hover:underline">
          Account settings
        </Link>
        {" · "}
        <Link href="/product/study-survivor" className="text-cocoa underline-offset-2 hover:underline">
          Shop again
        </Link>
      </p>
      </Reveal>
    </div>
  );
}

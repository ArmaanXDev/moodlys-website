import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { formatInrFromPaise } from "@/lib/money";
import { getUserDisplayName, getUserFirstName } from "@/lib/auth/display-name";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Your account",
  description: `Your ${siteConfig.name} orders and account.`,
};

function statusLabel(status: string) {
  switch (status) {
    case "paid":
      return "Paid";
    case "pending_payment":
      return "Awaiting payment";
    case "enquiry":
      return "Enquiry";
    case "cancelled":
      return "Cancelled";
    case "failed":
      return "Failed";
    default:
      return status;
  }
}

export default async function AccountPage() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login");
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
    <div className="container-wide py-16 sm:py-24">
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
        <h2 className="font-display text-2xl text-cocoa">Your orders</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-ink/60">
          Orders you place while signed in appear here with payment status and delivery details.
        </p>

        {!orders?.length ? (
          <p className="mt-8 border border-cocoa/10 bg-white/50 px-5 py-8 text-sm text-ink/70">
            No orders linked to this account yet.{" "}
            <Link href="/shop" className="text-cocoa underline-offset-2 hover:underline">
              Shop Study Survivor
            </Link>
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-cocoa/10 border border-cocoa/10 bg-white/50">
            {orders.map((order) => {
              const items = Array.isArray(order.items)
                ? (order.items as { name?: string; quantity?: number }[])
                : [];
              const itemSummary = items
                .map((item) => `${item.name ?? "Item"} × ${item.quantity ?? 1}`)
                .join(", ");
              const payable =
                order.total_paise != null
                  ? formatInrFromPaise(order.total_paise)
                  : `${formatInrFromPaise(order.subtotal_paise)} + delivery`;

              return (
                <li key={order.id} className="px-5 py-6 sm:px-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-lg text-cocoa">
                      Ref {String(order.id).slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs uppercase tracking-[0.14em] text-gold">
                      {statusLabel(String(order.status))}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-ink/55">
                    {new Date(order.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  {itemSummary ? (
                    <p className="mt-3 text-sm text-ink/70">{itemSummary}</p>
                  ) : null}
                  <p className="mt-2 text-sm text-cocoa">
                    {payable}
                    {order.delivery_label ? (
                      <span className="text-ink/50"> · {order.delivery_label}</span>
                    ) : null}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

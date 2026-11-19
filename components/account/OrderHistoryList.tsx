import Link from "next/link";
import { formatInrFromPaise } from "@/lib/money";
import { orderStatusLabel, type OrderRow } from "@/lib/orders/display";
import { fulfillmentStatusLabel } from "@/lib/orders/fulfillment";

export function OrderHistoryList({ orders }: { orders: OrderRow[] }) {
  if (!orders.length) {
    return (
      <p className="mt-8 border border-cocoa/10 bg-white/50 px-5 py-8 text-sm text-ink/70">
        No orders linked to this account yet.{" "}
        <Link href="/product/study-survivor" className="text-cocoa underline-offset-2 hover:underline">
          Shop Study Survivor
        </Link>
      </p>
    );
  }

  return (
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
                Ref{" "}
                {order.order_ref?.toUpperCase() ||
                  String(order.id).slice(0, 8).toUpperCase()}
              </p>
              <p className="text-xs uppercase tracking-[0.14em] text-gold">
                {orderStatusLabel(String(order.status))}
                {fulfillmentStatusLabel(order.fulfillment_status) ? (
                  <span className="text-ink/50"> · {fulfillmentStatusLabel(order.fulfillment_status)}</span>
                ) : null}
              </p>
            </div>
            <p className="mt-1 text-sm text-ink/55">
              {new Date(order.created_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
            {itemSummary ? <p className="mt-3 text-sm text-ink/70">{itemSummary}</p> : null}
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
  );
}

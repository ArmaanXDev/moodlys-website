"use client";

import Link from "next/link";
import { CheckoutProductImage } from "@/components/checkout/CheckoutProductImage";
import { useCart } from "@/components/cart/CartProvider";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { getProductById } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import type { CartTotals } from "@/lib/cart";

export function CheckoutOrderSummary({ totals: providedTotals }: { totals?: CartTotals } = {}) {
  const { items, totals: cartTotals, setQuantity } = useCart();
  // The checkout form passes discounted totals; fall back to the cart's own.
  const totals = providedTotals ?? cartTotals;

  const lines = items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      return { product, quantity: item.quantity };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));

  return (
    <aside className="border-t border-cocoa/10 bg-beige/35 lg:max-h-[inherit] lg:overflow-y-auto lg:border-l lg:border-t-0">
      <div className="px-5 py-4 lg:px-8 lg:py-8">
          <ul className="space-y-4">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-4">
                <div className="relative shrink-0">
                  <span className="absolute -right-2 -top-2 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-cocoa px-1 text-[11px] font-medium text-cream">
                    {quantity}
                  </span>
                  <div className="overflow-hidden rounded-lg border border-cocoa/10 bg-cream p-1">
                    <CheckoutProductImage image={product.images[0]} />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-cocoa">{product.name}</p>
                    <p className="shrink-0 text-sm text-cocoa">
                      {formatInrFromPaise(product.pricePaise * quantity)}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/55">58% dark · No Sugar · 50g</p>
                  <div className="mt-2">
                    <QuantitySelector
                      value={quantity}
                      onChange={(value) => setQuantity(product.id, value)}
                      id={`checkout-qty-${product.id}`}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2 border-t border-cocoa/10 pt-4 text-sm text-ink/80">
            {totals.bundles.map((line) => (
              <div key={`${line.quantity}-${line.count}`} className="flex justify-between gap-3">
                <dt className="text-ink/65">{line.label}</dt>
                <dd>{formatInrFromPaise(line.linePaise)}</dd>
              </div>
            ))}
            <div className="flex justify-between">
              <dt className="text-ink/65">Subtotal</dt>
              <dd>{formatInrFromPaise(totals.subtotalPaise)}</dd>
            </div>
            {totals.discountPaise > 0 ? (
              <div className="flex justify-between text-cocoa">
                <dt className="text-ink/65">
                  Discount {totals.couponCode ? `(${totals.couponCode})` : ""}
                </dt>
                <dd>−{formatInrFromPaise(totals.discountPaise)}</dd>
              </div>
            ) : null}
            {totals.savingsPaise > 0 ? (
              <div className="flex justify-between">
                <dt className="text-ink/65">MRP</dt>
                <dd className="text-ink/45 line-through">
                  {formatInrFromPaise(totals.mrpPaise)}
                </dd>
              </div>
            ) : null}
            {totals.savingsPaise > 0 ? (
              <div className="flex justify-between">
                <dt className="text-ink/65">You save</dt>
                <dd className="text-cocoa">{formatInrFromPaise(totals.savingsPaise)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink/65">Delivery</dt>
              <dd>
                {totals.deliveryPaise == null
                  ? "Enter PIN"
                  : totals.freeDeliveryApplied
                    ? "Free"
                    : formatInrFromPaise(totals.deliveryPaise)}
              </dd>
            </div>
            <div className="flex justify-between text-xs text-ink/55">
              <dt>Taxes</dt>
              <dd>Included in price</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-cocoa/10 pt-4">
            <span className="text-sm text-ink/65">Total</span>
            <p className="text-right">
              <span className="text-xs uppercase tracking-wide text-ink/50">INR </span>
              <span className="font-display text-2xl text-cocoa">
                {totals.totalPaise == null
                  ? `${formatInrFromPaise(totals.subtotalPaise)} + delivery`
                  : formatInrFromPaise(totals.totalPaise)}
              </span>
            </p>
          </div>

          <p className="mt-4 text-center text-xs text-ink/50 lg:text-left">
            <Link href="/cart" className="underline underline-offset-2 hover:text-gold">
              Return to cart
            </Link>
          </p>
      </div>
    </aside>
  );
}
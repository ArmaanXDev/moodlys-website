"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { ButtonLink } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { PinChecker } from "@/components/product/PinChecker";
import { getProductById } from "@/lib/config/product";
import { presetBundleTitle } from "@/lib/config/offers";
import { formatInrFromPaise } from "@/lib/money";
import { Reveal } from "@/components/ui/Reveal";

export function CartView() {
  const { items, totals, setQuantity, removeItem, hydrated } = useCart();

  if (!hydrated) {
    return <p className="text-sm text-ink/50">Loading cart…</p>;
  }

  if (items.length === 0) {
    return (
      <Reveal className="max-w-lg py-10">
        <h1 className="font-display text-4xl text-cocoa">Your cart is quiet.</h1>
        <p className="mt-4 text-ink/70">
          Study Survivor is waiting when you are. Bundle pricing is on the product page.
        </p>
        <div className="mt-8">
          <ButtonLink href="/product/study-survivor">Shop chocolate</ButtonLink>
        </div>
      </Reveal>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
      <Reveal>
      <ul className="space-y-6">
        {items.map((item) => {
          const product = getProductById(item.productId);
          if (!product) return null;
          return (
            <li key={item.productId} className="flex gap-4 border-b border-cocoa/10 pb-6 sm:gap-6">
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt}
                width={120}
                height={160}
                className="h-28 w-20 shrink-0 bg-beige object-contain sm:h-32 sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <Link href={`/product/${product.slug}`} className="font-display text-2xl text-cocoa">
                  {product.name}
                </Link>
                <p className="mt-1 text-sm text-ink/55">{product.netWeightGrams}g · bundle pricing at checkout</p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <QuantitySelector
                    value={item.quantity}
                    onChange={(value) => setQuantity(item.productId, value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="inline-flex min-h-11 items-center gap-2 text-sm text-ink/55 hover:text-cocoa"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      </Reveal>

      <Reveal delay={80}>
      <aside className="offer-card card-panel h-fit p-5 sm:p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-cocoa">Summary</h2>
        <dl className="mt-6 space-y-3 text-sm">
          {totals.bundles.map((line) => (
            <div key={`${line.quantity}-${line.count}`} className="flex justify-between gap-4">
              <dt>
                {line.count > 1 ? `${line.count} × ` : ""}
                {presetBundleTitle(line.quantity)}
              </dt>
              <dd>{formatInrFromPaise(line.linePaise)}</dd>
            </div>
          ))}
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatInrFromPaise(totals.subtotalPaise)}</dd>
          </div>
          {totals.savingsPaise > 0 ? (
            <div className="flex justify-between text-cocoa">
              <dt>Saved vs MRP</dt>
              <dd>{formatInrFromPaise(totals.savingsPaise)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>
              {totals.deliveryPaise == null
                ? "—"
                : totals.freeDeliveryApplied
                  ? "Free"
                  : formatInrFromPaise(totals.deliveryPaise)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-cocoa/10 pt-3 font-medium">
            <dt>Total</dt>
            <dd>
              {totals.totalPaise == null
                ? formatInrFromPaise(totals.subtotalPaise)
                : formatInrFromPaise(totals.totalPaise)}
            </dd>
          </div>
        </dl>
        <div className="mt-5">
          <PinChecker />
        </div>
        <div className="mt-6">
          <ButtonLink href="/checkout" className="w-full">
            Continue to checkout
          </ButtonLink>
        </div>
      </aside>
      </Reveal>
    </div>
  );
}

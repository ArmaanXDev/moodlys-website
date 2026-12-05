"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { ProductTrustBadges } from "@/components/product/ProductTrustBadges";
import { IngredientsNutritionAccordion } from "@/components/product/IngredientsNutritionAccordion";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import { useBundleSelection } from "@/components/product/useBundleSelection";
import { trackAddToCart, trackBeginCheckout } from "@/lib/analytics/client";
import type { Product } from "@/lib/config/product";
import { diwaliOffers, savingsVsMrpPaise, UNIT_PRICE_PAISE } from "@/lib/config/offers";
import { formatInrFromPaise } from "@/lib/money";

const PRESET_BUNDLES = diwaliOffers.bundles;

const bundleCardSurface =
  "rounded-xl border-2 border-gold/55 bg-[#3a2119] text-[#f7f0e5] shadow-none transition-[border-color,box-shadow,transform] duration-[250ms]";
const bundleCardIdle = "hover:border-gold";
const bundleCardActive =
  "border-gold shadow-[0_0_28px_rgba(200,166,106,0.28)] ring-2 ring-gold/50";

export function ProductBuyBox({
  product,
  showDetails = true,
}: {
  product: Product;
  showDetails?: boolean;
}) {
  const router = useRouter();
  const { addItem, items, setQuantity } = useCart();
  const contextSelection = useContext(BundleSelectionContext);
  const localSelection = useBundleSelection();
  const {
    selectedId,
    setSelectedId,
    customQty,
    setCustomQty,
    barCount,
    lineTotalPaise,
  } = contextSelection ?? localSelection;

  const [notice, setNotice] = useState("");
  const fourBarSave =
    barCount >= 4 ? savingsVsMrpPaise(barCount, lineTotalPaise) : 0;

  const add = () => {
    addItem(product.id, barCount);
    trackAddToCart({
      itemId: product.sku,
      itemName: product.name,
      quantity: barCount,
      pricePaise: product.pricePaise,
    });
    setNotice(
      barCount === 1 ? `${product.name} added to cart.` : `${barCount} bars added to cart.`,
    );
  };

  const checkoutWithBars = (quantity: number) => {
    if (!product.inStock) return;
    const alreadyInCart = items.some((item) => item.productId === product.id);
    if (alreadyInCart) {
      setQuantity(product.id, quantity);
    } else {
      addItem(product.id, quantity);
    }
    trackAddToCart({
      itemId: product.sku,
      itemName: product.name,
      quantity,
      pricePaise: product.pricePaise,
    });
    trackBeginCheckout({
      valuePaise: quantity * UNIT_PRICE_PAISE,
      items: [{ itemId: product.sku, itemName: product.name, quantity, pricePaise: product.pricePaise }],
    });
    router.push("/checkout");
  };

  const buyNow = () => {
    checkoutWithBars(barCount);
  };

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm uppercase tracking-[0.16em] text-cocoa/80">Choose your pack</legend>
        <div className="space-y-3" role="radiogroup" aria-label="Choose your pack">
        <div className="grid gap-3 sm:grid-cols-2">
          {PRESET_BUNDLES.map((bundle) => {
            const active = selectedId === bundle.id;
            const savePaise = savingsVsMrpPaise(bundle.quantity, bundle.pricePaise);
            return (
              <button
                key={bundle.id}
                type="button"
                disabled={!product.inStock}
                onClick={() => checkoutWithBars(bundle.quantity)}
                className={`relative flex h-full cursor-pointer flex-col gap-2 px-5 py-4 text-left motion-safe:hover:-translate-y-0.5 ${bundleCardSurface} ${
                  active ? bundleCardActive : bundleCardIdle
                }`}
              >
                <span className="inline-flex min-h-7 w-fit items-center rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                  {bundle.id === "four"
                    ? "Most popular · Free delivery"
                    : `${bundle.quantity} ${bundle.quantity === 1 ? "bar" : "bars"} · 50g`}
                </span>
                <span className="mt-auto flex items-end justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block min-h-[2.75rem] text-base font-semibold leading-snug text-[#f7f0e5] sm:text-lg">
                      {bundle.title}
                    </span>
                    <span className="mt-1 block text-sm text-[#f7f0e5] sm:text-[15px]">
                      {bundle.id === "four" && savePaise > 0
                        ? `${formatInrFromPaise(bundle.pricePaise)} · Save ${formatInrFromPaise(savePaise)} vs MRP`
                        : bundle.subtitle}
                    </span>
                  </span>
                  <span className="shrink-0 font-display text-2xl text-gold sm:text-[1.65rem]">
                    {formatInrFromPaise(bundle.pricePaise)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div
          role="radio"
          aria-checked={selectedId === "custom"}
          tabIndex={0}
          onClick={() => setSelectedId("custom")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setSelectedId("custom");
            }
          }}
          className={`relative flex cursor-pointer items-center justify-between gap-4 px-5 py-4 ${bundleCardSurface} ${
            selectedId === "custom" ? bundleCardActive : bundleCardIdle
          }`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-3 text-[#f7f0e5]">
            <span>
              <span className="block text-base font-semibold text-[#f7f0e5] sm:text-lg">5+ bars</span>
              <span className="mt-1 block text-sm text-[#f7f0e5] sm:text-[15px]">
                ₹179 per bar · free delivery at 4+
              </span>
            </span>
          </span>
          <div onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>
            {selectedId === "custom" ? (
              <QuantitySelector
                value={customQty}
                onChange={setCustomQty}
                min={5}
                max={20}
                variant="dark"
              />
            ) : (
              <span className="shrink-0 text-base font-semibold text-[#f7f0e5] sm:text-lg">Custom</span>
            )}
          </div>
        </div>
        </div>
      </fieldset>

      <ProductTrustBadges />

      <p className="text-sm text-cocoa/70" aria-live="polite">
        Total for this selection:{" "}
        <span className="font-display text-lg text-gold">{formatInrFromPaise(lineTotalPaise)}</span>
        {barCount >= 4 ? (
          <span className="ml-2 text-xs uppercase tracking-wide text-gold">Free delivery</span>
        ) : null}
        {fourBarSave > 0 ? (
          <span className="ml-2 text-xs text-cocoa/55">
            · Save {formatInrFromPaise(fourBarSave)} vs MRP
          </span>
        ) : null}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="gold"
          onClick={add}
          disabled={!product.inStock}
          className="btn-luxury flex-1 rounded-lg"
        >
          {product.inStock ? "Add to Cart" : "Currently unavailable"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={buyNow}
          disabled={!product.inStock}
          className="flex-1 rounded-lg"
        >
          Buy Now
        </Button>
      </div>

      {notice ? (
        <p className="text-sm text-cocoa" role="status">
          {notice}{" "}
          <a className="text-gold underline underline-offset-4" href="/cart">
            View cart
          </a>
        </p>
      ) : null}

      {showDetails ? <IngredientsNutritionAccordion product={product} /> : null}
    </div>
  );
}
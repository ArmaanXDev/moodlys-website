"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/ui/QuantitySelector";
import { ProductTrustBadges } from "@/components/product/ProductTrustBadges";
import { PurchaseTrustStrip } from "@/components/product/PurchaseTrustStrip";
import { IngredientsNutritionAccordion } from "@/components/product/IngredientsNutritionAccordion";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import { useBundleSelection } from "@/components/product/useBundleSelection";
import { trackAddToCart, trackBeginCheckout } from "@/lib/analytics/client";
import type { Product } from "@/lib/config/product";
import { diwaliOffers, savingsVsMrpPaise } from "@/lib/config/offers";
import { formatInrFromPaise } from "@/lib/money";

const PRESET_BUNDLES = diwaliOffers.bundles;

const bundleCardSurface =
  "rounded-xl border-2 border-gold/55 bg-[#3a2119] text-[#f7f0e5] shadow-none transition-[border-color,box-shadow,transform] duration-[250ms]";
const bundleCardIdle = "hover:border-gold";
const bundleCardActive =
  "border-gold shadow-[0_0_28px_rgba(200,166,106,0.28)] ring-2 ring-gold/50";

export function ProductBuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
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

  const buyNow = () => {
    addItem(product.id, barCount);
    trackAddToCart({
      itemId: product.sku,
      itemName: product.name,
      quantity: barCount,
      pricePaise: product.pricePaise,
    });
    trackBeginCheckout({
      valuePaise: lineTotalPaise,
      items: [{ itemId: product.sku, itemName: product.name, quantity: barCount, pricePaise: product.pricePaise }],
    });
    router.push("/checkout");
  };

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm uppercase tracking-[0.16em] text-cocoa/80">Choose your pack</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRESET_BUNDLES.map((bundle) => {
            const active = selectedId === bundle.id;
            const savePaise = savingsVsMrpPaise(bundle.quantity, bundle.pricePaise);
            return (
              <label
                key={bundle.id}
                className={`relative flex cursor-pointer flex-col justify-between gap-3 px-5 py-5 motion-safe:hover:-translate-y-0.5 ${bundleCardSurface} ${
                  active ? bundleCardActive : bundleCardIdle
                }`}
              >
                <input
                  type="radio"
                  name="bundle"
                  className="sr-only"
                  checked={active}
                  onChange={() => setSelectedId(bundle.id)}
                />
                {bundle.id === "four" ? (
                  <span className="inline-flex w-fit rounded-full border border-gold bg-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
                    Most Popular · Free Delivery · Gift-ready
                  </span>
                ) : (
                  <span className="h-[26px]" aria-hidden />
                )}
                <span className="flex items-end justify-between gap-3">
                  <span>
                    <span className="block text-base font-semibold leading-snug text-[#f7f0e5] sm:text-lg">
                      {bundle.title}
                    </span>
                    <span className="mt-1 block text-sm text-[#f7f0e5] sm:text-[15px]">{bundle.subtitle}</span>
                    {bundle.id === "four" && savePaise > 0 ? (
                      <span className="mt-1 block text-xs text-gold/90">
                        Save {formatInrFromPaise(savePaise)} vs MRP · free delivery
                      </span>
                    ) : null}
                  </span>
                  <span className="font-display text-2xl text-gold sm:text-[1.65rem]">
                    {formatInrFromPaise(bundle.pricePaise)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        <label
          className={`flex cursor-pointer items-center justify-between gap-4 px-5 py-4 ${bundleCardSurface} ${
            selectedId === "custom" ? bundleCardActive : bundleCardIdle
          }`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-3 text-[#f7f0e5]">
            <input
              type="radio"
              name="bundle"
              className="sr-only"
              checked={selectedId === "custom"}
              onChange={() => setSelectedId("custom")}
            />
            <span>
              <span className="block text-base font-semibold text-[#f7f0e5] sm:text-lg">5+ bars</span>
              <span className="mt-1 block text-sm text-[#f7f0e5] sm:text-[15px]">
                ₹179 per bar · free delivery at 4+
              </span>
            </span>
          </span>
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
        </label>
      </fieldset>

      <ProductTrustBadges />

      <p className="text-sm text-cocoa/70">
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

      <PurchaseTrustStrip />

      <IngredientsNutritionAccordion product={product} />
    </div>
  );
}
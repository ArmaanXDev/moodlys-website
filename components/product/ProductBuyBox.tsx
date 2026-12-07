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
import {
  CUSTOM_MIN_QUANTITY,
  MAX_QUANTITY,
  MRP_PER_BAR_PAISE,
  priceForQuantity,
  productBundles,
} from "@/lib/pricing";
import { formatInrFromPaise } from "@/lib/money";

const bundleCardSurface =
  "rounded-xl border-2 border-gold/55 bg-[#3a2119] text-[#f7f0e5] shadow-none transition-[border-color,box-shadow,transform] duration-[250ms]";
const bundleCardIdle = "hover:border-gold";
const bundleCardActive =
  "border-gold shadow-[0_0_28px_rgba(200,166,106,0.28)] ring-2 ring-gold/50";

/** Rupees, dropping the trailing .00 that formatInrFromPaise keeps. */
function rupees(paise: number) {
  const value = paise / 100;
  return Number.isInteger(value) ? `₹${value}` : `₹${value.toFixed(2)}`;
}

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
  const { selectedId, setSelectedId, customQty, setCustomQty, barCount, lineTotalPaise } =
    contextSelection ?? localSelection;

  const [notice, setNotice] = useState("");
  const priced = priceForQuantity(barCount);
  const freeDelivery = barCount >= 4;

  const track = (quantity: number) => {
    trackAddToCart({
      itemId: product.sku,
      itemName: product.name,
      quantity,
      pricePaise: product.pricePaise,
    });
  };

  const add = () => {
    addItem(product.id, barCount);
    track(barCount);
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
    track(quantity);
    trackBeginCheckout({
      valuePaise: priceForQuantity(quantity).pricePaise,
      items: [
        { itemId: product.sku, itemName: product.name, quantity, pricePaise: product.pricePaise },
      ],
    });
    router.push("/checkout");
  };

  const buyNow = () => checkoutWithBars(barCount);

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm uppercase tracking-[0.16em] text-cocoa/80">
          Choose your pack
        </legend>
        <div className="space-y-3" role="radiogroup" aria-label="Choose your pack">
          <div className="grid gap-3 sm:grid-cols-2">
            {productBundles.map((bundle) => {
              const active = selectedId === bundle.id;
              const mrp = MRP_PER_BAR_PAISE * bundle.quantity;
              const savePaise = Math.max(0, mrp - bundle.pricePaise);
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
                    {bundle.badge}
                  </span>
                  <span className="mt-auto flex items-end justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block min-h-[2.75rem] text-base font-semibold leading-snug text-[#f7f0e5] sm:text-lg">
                        {bundle.title}
                      </span>
                      <span className="mt-1 block text-sm text-[#f7f0e5]/80 sm:text-[15px]">
                        Buy {bundle.quantity} {bundle.quantity === 1 ? "bar" : "bars"}
                        {bundle.quantity >= 4 ? " + free delivery" : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      {savePaise > 0 ? (
                        <span className="block text-sm text-[#f7f0e5]/55 line-through">
                          {rupees(mrp)}
                        </span>
                      ) : null}
                      <span className="block font-display text-2xl text-gold sm:text-[1.65rem]">
                        {formatInrFromPaise(bundle.pricePaise)}
                      </span>
                      {savePaise > 0 ? (
                        <span className="mt-0.5 block text-[11px] uppercase tracking-[0.1em] text-gold/90">
                          Save {rupees(savePaise)}
                        </span>
                      ) : null}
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
                <span className="block text-base font-semibold text-[#f7f0e5] sm:text-lg">
                  {CUSTOM_MIN_QUANTITY}+ bars
                </span>
                <span className="mt-1 block text-sm text-[#f7f0e5]/80 sm:text-[15px]">
                  Save more per bar · free delivery
                </span>
                {selectedId === "custom" ? (
                  <span className="mt-1 block text-xs text-gold">
                    {barCount} bars · {formatInrFromPaise(lineTotalPaise)}
                  </span>
                ) : null}
              </span>
            </span>
            <div
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {selectedId === "custom" ? (
                <QuantitySelector
                  value={customQty}
                  onChange={setCustomQty}
                  min={CUSTOM_MIN_QUANTITY}
                  max={MAX_QUANTITY}
                  variant="dark"
                />
              ) : (
                <span className="shrink-0 text-base font-semibold text-[#f7f0e5] sm:text-lg">
                  Custom
                </span>
              )}
            </div>
          </div>
        </div>
      </fieldset>

      {/* Trust badges used to sit between the pack cards and the buttons,
          adding ~56px and pushing Add to Cart / Buy Now off a phone screen.
          Moved below the actions so the primary CTA follows the selection
          immediately. */}
      <p className="text-sm text-cocoa/70" aria-live="polite">
        Total for this selection:{" "}
        {priced.savingsPaise > 0 ? (
          <span className="mr-2 text-cocoa/45 line-through">
            {formatInrFromPaise(priced.mrpPaise)}
          </span>
        ) : null}
        <span className="font-display text-lg text-gold">
          {formatInrFromPaise(lineTotalPaise)}
        </span>
        {freeDelivery ? (
          <span className="ml-2 text-xs uppercase tracking-wide text-gold">Free delivery</span>
        ) : null}
        {priced.savingsPaise > 0 ? (
          <span className="ml-2 text-xs text-cocoa/55">
            · You save {formatInrFromPaise(priced.savingsPaise)}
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

      <ProductTrustBadges />

      {showDetails ? <IngredientsNutritionAccordion product={product} /> : null}
    </div>
  );
}

"use client";

import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import { trackAddToCart, trackBeginCheckout } from "@/lib/analytics/client";
import { featuredProduct } from "@/lib/config/product";
import { priceForQuantity } from "@/lib/pricing";
import { formatInrFromPaise } from "@/lib/money";

const DEFAULT_BARS = 4;

export function ProductMobileStickyBar() {
  const selection = useContext(BundleSelectionContext);
  const product = featuredProduct;
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(true);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      setUnlocked(true);
      return;
    }
    const node = document.querySelector("[data-featured-product]");
    if (!node) {
      setUnlocked(true);
      return;
    }
    // IntersectionObserver instead of per-scroll getBoundingClientRect():
    // a negative bottom margin makes the "root" the top 88% of the viewport, so
    // first intersection == the section top has risen above 88vh.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setUnlocked(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!mounted) return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterInView(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [mounted, pathname]);

  if (!mounted || !unlocked || footerInView) return null;

  const barCount = selection?.barCount ?? DEFAULT_BARS;
  const priced = priceForQuantity(barCount);
  const lineTotalPaise = selection?.lineTotalPaise ?? priced.pricePaise;
  const mrpPaise = priced.mrpPaise;
  const savingsPaise = Math.max(0, mrpPaise - lineTotalPaise);

  const add = () => {
    addItem(product.id, barCount);
    trackAddToCart({
      itemId: product.sku,
      itemName: product.name,
      quantity: barCount,
      pricePaise: product.pricePaise,
    });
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
      items: [
        {
          itemId: product.sku,
          itemName: product.name,
          quantity: barCount,
          pricePaise: product.pricePaise,
        },
      ],
    });
    router.push("/checkout");
  };

  return createPortal(
    <div
      className="fixed inset-x-0 bottom-0 z-[85] border-t border-gold/20 bg-cream"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      role="region"
      aria-label="Quick add to cart"
    >
      <div className="container-wide flex items-center gap-3 py-3">
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium text-cocoa">{product.name}</p>
          <p className="text-cocoa/65">
            {barCount} {barCount === 1 ? "bar" : "bars"}
            {savingsPaise > 0 ? (
              <>
                {" · "}
                <span className="text-cocoa/40 line-through">
                  {formatInrFromPaise(mrpPaise)}
                </span>
              </>
            ) : null}{" "}
            <span className={savingsPaise > 0 ? "font-medium text-cocoa" : undefined}>
              {formatInrFromPaise(lineTotalPaise)}
            </span>
            {barCount >= 4 ? (
              <span className="ml-1 text-[10px] uppercase tracking-wider text-gold">Free delivery</span>
            ) : null}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="shrink-0 px-2.5 text-xs sm:px-3 sm:text-sm"
          disabled={!product.inStock}
          onClick={add}
        >
          Add to Cart
        </Button>
        <Button
          type="button"
          variant="gold"
          className="btn-luxury shrink-0 px-3 text-xs sm:px-4 sm:text-sm"
          disabled={!product.inStock}
          onClick={buyNow}
        >
          Buy Now
        </Button>
      </div>
    </div>,
    document.body,
  );
}

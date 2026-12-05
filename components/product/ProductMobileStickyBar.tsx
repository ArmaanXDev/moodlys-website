"use client";

import { useContext, useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import { trackAddToCart, trackBeginCheckout } from "@/lib/analytics/client";
import type { Product } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";

export function ProductMobileStickyBar({
  product,
  unlockRef,
}: {
  product: Product;
  unlockRef?: RefObject<HTMLElement | null>;
}) {
  const selection = useContext(BundleSelectionContext);
  const { addItem } = useCart();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(!unlockRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!unlockRef) {
      setUnlocked(true);
      return;
    }
    const node = unlockRef.current;
    if (!node) return;

    const update = () => {
      setUnlocked(node.getBoundingClientRect().top <= window.innerHeight * 0.88);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new IntersectionObserver(update, { threshold: 0 });
    observer.observe(node);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, [unlockRef]);

  if (!selection || !mounted || !unlocked) return null;

  const { barCount, lineTotalPaise } = selection;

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
      className="fixed inset-x-0 bottom-0 z-[85] border-t border-gold/20 bg-cream/95 backdrop-blur"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      role="region"
      aria-label="Quick add to cart"
    >
      <div className="container-wide flex items-center gap-3 py-3">
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium text-cocoa">{product.name}</p>
          <p className="text-cocoa/65">
            {barCount} {barCount === 1 ? "bar" : "bars"} · {formatInrFromPaise(lineTotalPaise)}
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

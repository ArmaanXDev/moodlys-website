"use client";

import { useContext, useEffect, useState, type RefObject } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import type { Product } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";

export function ProductMobileStickyBar({
  product,
  sentinelRef,
}: {
  product: Product;
  sentinelRef: RefObject<HTMLElement | null>;
}) {
  const selection = useContext(BundleSelectionContext);
  const { addItem } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !selection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting);
      },
      { root: null, threshold: 0, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [sentinelRef, selection]);

  if (!selection) return null;

  const { barCount, lineTotalPaise } = selection;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-[85] border-t border-gold/20 bg-cream/95 backdrop-blur transition-transform duration-[250ms] lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      role="region"
      aria-label="Quick add to cart"
      aria-hidden={!visible}
    >
      <div className="container-wide flex items-center gap-4 py-3">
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
          variant="gold"
          className="btn-luxury shrink-0 px-5"
          disabled={!product.inStock}
          onClick={() => addItem(product.id, barCount)}
        >
          Add to Cart
        </Button>
      </div>
    </div>
  );
}
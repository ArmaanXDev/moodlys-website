"use client";

import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { BundleSelectionContext } from "@/components/product/BundleSelectionContext";
import { trackAddToCart, trackBeginCheckout } from "@/lib/analytics/client";
import { featuredProduct } from "@/lib/config/product";
import { UNIT_PRICE_PAISE } from "@/lib/config/offers";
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
    const update = () => {
      setUnlocked(node.getBoundingClientRect().top <= window.innerHeight * 0.88);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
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
  const lineTotalPaise = selection?.lineTotalPaise ?? barCount * UNIT_PRICE_PAISE;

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

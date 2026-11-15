"use client";

import { useRef, type ReactNode } from "react";
import { BundleSelectionProvider } from "@/components/product/BundleSelectionContext";
import { ProductMobileStickyBar } from "@/components/product/ProductMobileStickyBar";
import type { Product } from "@/lib/config/product";

export function ProductPurchaseShell({
  product,
  children,
}: {
  product: Product;
  children: ReactNode;
}) {
  const buySentinelRef = useRef<HTMLDivElement>(null);

  return (
    <BundleSelectionProvider>
      {children}
      <div ref={buySentinelRef} className="pointer-events-none h-px w-full" aria-hidden />
      <ProductMobileStickyBar product={product} sentinelRef={buySentinelRef} />
    </BundleSelectionProvider>
  );
}
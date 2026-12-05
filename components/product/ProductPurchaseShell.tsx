"use client";

import type { ReactNode, RefObject } from "react";
import { BundleSelectionProvider } from "@/components/product/BundleSelectionContext";
import { ProductMobileStickyBar } from "@/components/product/ProductMobileStickyBar";
import type { Product } from "@/lib/config/product";

export function ProductPurchaseShell({
  product,
  children,
  unlockRef,
}: {
  product: Product;
  children: ReactNode;
  /** When set, sticky ATC only appears once this element reaches the viewport (home hero stays clear). */
  unlockRef?: RefObject<HTMLElement | null>;
}) {
  return (
    <BundleSelectionProvider>
      {children}
      <ProductMobileStickyBar product={product} unlockRef={unlockRef} />
    </BundleSelectionProvider>
  );
}

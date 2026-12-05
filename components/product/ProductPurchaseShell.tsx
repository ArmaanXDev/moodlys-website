"use client";

import type { ReactNode } from "react";
import { BundleSelectionProvider } from "@/components/product/BundleSelectionContext";
import type { Product } from "@/lib/config/product";

export function ProductPurchaseShell({
  children,
}: {
  product: Product;
  children: ReactNode;
  unlockRef?: unknown;
}) {
  return <BundleSelectionProvider>{children}</BundleSelectionProvider>;
}

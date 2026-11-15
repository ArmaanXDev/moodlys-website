"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useBundleSelection, type BundleSelection } from "@/components/product/useBundleSelection";

const BundleSelectionContext = createContext<BundleSelection | null>(null);

export function BundleSelectionProvider({ children }: { children: ReactNode }) {
  const selection = useBundleSelection();
  return (
    <BundleSelectionContext.Provider value={selection}>{children}</BundleSelectionContext.Provider>
  );
}

export function useBundleSelectionContext() {
  return useContext(BundleSelectionContext);
}

export { BundleSelectionContext };
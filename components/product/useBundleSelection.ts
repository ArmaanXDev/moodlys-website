"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { clampQuantity } from "@/lib/cart";
import {
  CUSTOM_MIN_QUANTITY,
  priceForQuantity,
  productBundles,
  type Bundle,
  type BundleId,
} from "@/lib/pricing";

export type BundleSelectionId = BundleId | "custom";

function defaultBundle(): Bundle {
  return (
    productBundles.find((bundle) => bundle.defaultSelected) ??
    productBundles.find((bundle) => bundle.id === "four") ??
    productBundles[0]
  );
}

export type BundleSelection = {
  selectedId: BundleSelectionId;
  setSelectedId: (id: BundleSelectionId) => void;
  customQty: number;
  setCustomQty: (qty: number) => void;
  barCount: number;
  lineTotalPaise: number;
};

export function useBundleSelection(): BundleSelection {
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<BundleSelectionId>(defaultBundle().id);
  const [customQty, setCustomQty] = useState(CUSTOM_MIN_QUANTITY);

  useEffect(() => {
    const fromQuery = searchParams.get("bundle");
    if (!fromQuery) return;
    const match = productBundles.find((bundle) => bundle.id === fromQuery);
    if (match) setSelectedId(match.id);
  }, [searchParams]);

  const barCount = useMemo(() => {
    if (selectedId === "custom") return clampQuantity(customQty);
    const preset = productBundles.find((bundle) => bundle.id === selectedId);
    return preset?.quantity ?? defaultBundle().quantity;
  }, [selectedId, customQty]);

  // Authoritative price: preset pack price, or the custom per-bar ladder above it.
  const lineTotalPaise = priceForQuantity(barCount).pricePaise;

  return {
    selectedId,
    setSelectedId,
    customQty,
    setCustomQty,
    barCount,
    lineTotalPaise,
  };
}

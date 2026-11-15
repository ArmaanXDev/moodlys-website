"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { clampQuantity } from "@/lib/cart";
import { diwaliOffers, UNIT_PRICE_PAISE, type BundleOffer } from "@/lib/config/offers";

function defaultBundle(): BundleOffer {
  return (
    diwaliOffers.bundles.find((bundle) => bundle.defaultSelected) ??
    diwaliOffers.bundles.find((bundle) => bundle.id === "four") ??
    diwaliOffers.bundles[0]
  );
}

export type BundleSelection = {
  selectedId: BundleOffer["id"] | "custom";
  setSelectedId: (id: BundleOffer["id"] | "custom") => void;
  customQty: number;
  setCustomQty: (qty: number) => void;
  barCount: number;
  lineTotalPaise: number;
};

export function useBundleSelection(): BundleSelection {
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<BundleOffer["id"] | "custom">(defaultBundle().id);
  const [customQty, setCustomQty] = useState(5);

  useEffect(() => {
    const fromQuery = searchParams.get("bundle");
    if (!fromQuery) return;
    const match = diwaliOffers.bundles.find((bundle) => bundle.id === fromQuery);
    if (match) setSelectedId(match.id);
  }, [searchParams]);

  const barCount = useMemo(() => {
    if (selectedId === "custom") return clampQuantity(customQty);
    const preset = diwaliOffers.bundles.find((bundle) => bundle.id === selectedId);
    return preset?.quantity ?? defaultBundle().quantity;
  }, [selectedId, customQty]);

  const lineTotalPaise = barCount * UNIT_PRICE_PAISE;

  return {
    selectedId,
    setSelectedId,
    customQty,
    setCustomQty,
    barCount,
    lineTotalPaise,
  };
}
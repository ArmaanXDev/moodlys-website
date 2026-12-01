"use client";

import { useEffect } from "react";
import { trackViewItem } from "@/lib/analytics/client";

export function ProductViewTracker({
  itemId,
  itemName,
  pricePaise,
}: {
  itemId: string;
  itemName: string;
  pricePaise: number;
}) {
  useEffect(() => {
    trackViewItem({ itemId, itemName, pricePaise });
  }, [itemId, itemName, pricePaise]);

  return null;
}
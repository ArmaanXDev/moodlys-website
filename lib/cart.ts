import type { Product } from "@/lib/config/product";
import { diwaliOffers } from "@/lib/config/offers";
import { quotePinRate, shippingConfig } from "@/lib/config/shipping";

export const CART_STORAGE_KEY = "moodlys-cart-v2";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type BundleLine = {
  quantity: 1 | 2 | 4;
  count: number;
  unitPricePaise: number;
  linePaise: number;
};

export type CartTotals = {
  quantity: number;
  subtotalPaise: number;
  mrpPaise: number;
  savingsPaise: number;
  bundles: BundleLine[];
  deliveryPaise: number | null;
  deliveryLabel: string;
  freeDeliveryApplied: boolean;
  totalPaise: number | null;
  pin: string;
};

export function clampQuantity(quantity: number) {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(20, Math.max(1, Math.floor(quantity)));
}

export function bundlePricePaise(quantity: number): { paise: number; bundles: BundleLine[] } {
  const four = diwaliOffers.bundles.find((bundle) => bundle.quantity === 4)!;
  const two = diwaliOffers.bundles.find((bundle) => bundle.quantity === 2)!;
  const one = diwaliOffers.bundles.find((bundle) => bundle.quantity === 1)!;

  let remaining = Math.max(0, quantity);
  const fours = Math.floor(remaining / 4);
  remaining -= fours * 4;
  const twos = Math.floor(remaining / 2);
  remaining -= twos * 2;
  const ones = remaining;

  const bundles: BundleLine[] = [];
  if (fours) {
    bundles.push({
      quantity: 4,
      count: fours,
      unitPricePaise: four.pricePaise,
      linePaise: fours * four.pricePaise,
    });
  }
  if (twos) {
    bundles.push({
      quantity: 2,
      count: twos,
      unitPricePaise: two.pricePaise,
      linePaise: twos * two.pricePaise,
    });
  }
  if (ones) {
    bundles.push({
      quantity: 1,
      count: ones,
      unitPricePaise: one.pricePaise,
      linePaise: ones * one.pricePaise,
    });
  }

  const paise = bundles.reduce((sum, line) => sum + line.linePaise, 0);
  return { paise, bundles };
}

export function qualifiesForFourBarFreeDelivery(quantity: number) {
  return (
    diwaliOffers.enabled &&
    diwaliOffers.freeDeliveryOnFourBarOffer &&
    shippingConfig.freeDelivery.enabled &&
    shippingConfig.freeDelivery.when === "four-bar-bundle-only" &&
    quantity >= 4 &&
    quantity % 4 === 0
  );
}

export function calculateTotals(
  items: CartItem[],
  catalog: Product[],
  destinationPin = "",
): CartTotals {
  const quantity = items.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    return product ? sum + item.quantity : sum;
  }, 0);

  const { paise: subtotalPaise, bundles } = bundlePricePaise(quantity);
  const mrpPaise = items.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    if (!product) return sum;
    return sum + product.mrpPaise * item.quantity;
  }, 0);

  const pinQuote = quotePinRate(destinationPin);
  let deliveryPaise: number | null = null;
  let deliveryLabel = pinQuote.message;
  let freeDeliveryApplied = false;

  if (quantity === 0) {
    deliveryLabel = "Add bars to see delivery.";
  } else if (qualifiesForFourBarFreeDelivery(quantity) && pinQuote.status !== "invalid") {
    deliveryPaise = 0;
    freeDeliveryApplied = true;
    deliveryLabel = pinQuote.status === "need-pin"
      ? "Free delivery on this 4-bar Diwali offer. Enter a PIN so we still know where to send it."
      : "Free delivery on this 4-bar Diwali offer.";
  } else if (pinQuote.status === "quoted") {
    deliveryPaise = pinQuote.ratePaise;
    deliveryLabel = pinQuote.message;
  } else {
    deliveryPaise = null;
  }

  const totalPaise =
    deliveryPaise == null ? null : subtotalPaise + deliveryPaise;

  return {
    quantity,
    subtotalPaise,
    mrpPaise,
    savingsPaise: Math.max(0, mrpPaise - subtotalPaise),
    bundles,
    deliveryPaise,
    deliveryLabel,
    freeDeliveryApplied,
    totalPaise,
    pin: destinationPin,
  };
}

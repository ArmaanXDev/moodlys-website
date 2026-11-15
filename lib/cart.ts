import type { Product } from "@/lib/config/product";
import { UNIT_PRICE_PAISE } from "@/lib/config/offers";
import {
  deliveryChargeLabel,
  deliveryChargePaise,
  isValidIndianPin,
  normalizePinCode,
  shippingConfig,
} from "@/lib/config/shipping";

export const CART_STORAGE_KEY = "moodlys-cart-v2";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type BundleLine = {
  quantity: number;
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
  pinValid: boolean;
};

export function clampQuantity(quantity: number) {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(20, Math.max(1, Math.floor(quantity)));
}

export function bundlePricePaise(quantity: number): { paise: number; bundles: BundleLine[] } {
  const qty = Math.max(0, quantity);
  const paise = qty * UNIT_PRICE_PAISE;
  const bundles: BundleLine[] =
    qty > 0
      ? [
          {
            quantity: qty,
            count: 1,
            unitPricePaise: UNIT_PRICE_PAISE,
            linePaise: paise,
          },
        ]
      : [];
  return { paise, bundles };
}

export function qualifiesForFourBarFreeDelivery(quantity: number, subtotalPaise?: number) {
  if (!shippingConfig.freeDelivery.enabled) return false;
  if (quantity >= shippingConfig.freeDelivery.minBars) return true;
  if (typeof subtotalPaise === "number" && subtotalPaise >= shippingConfig.freeDelivery.minSubtotalPaise) {
    return true;
  }
  return false;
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

  const pin = normalizePinCode(destinationPin);
  const pinValid = pin ? isValidIndianPin(pin) : false;

  let deliveryPaise: number | null = null;
  let deliveryLabel = deliveryChargeLabel(quantity, destinationPin);
  let freeDeliveryApplied = false;

  if (quantity === 0) {
    deliveryLabel = "Add bars to see delivery.";
  } else if (qualifiesForFourBarFreeDelivery(quantity, subtotalPaise)) {
    deliveryPaise = 0;
    freeDeliveryApplied = true;
    deliveryLabel = deliveryChargeLabel(quantity, destinationPin);
  } else {
    deliveryPaise = deliveryChargePaise(quantity, destinationPin);
    deliveryLabel = deliveryChargeLabel(quantity, destinationPin);
  }

  const totalPaise =
    quantity === 0 || deliveryPaise === null ? null : subtotalPaise + deliveryPaise;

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
    pinValid,
  };
}
import type { Product } from "@/lib/config/product";
import {
  CUSTOM_BAR_PAISE,
  CUSTOM_MIN_QUANTITY,
  FREE_DELIVERY_MIN_BARS,
  MAX_QUANTITY,
  MRP_PER_BAR_PAISE,
  getBundleByQuantity,
  priceForQuantity,
} from "@/lib/pricing";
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
  /** Preset bundle title when this line matches one, else "N bars". */
  label: string;
};

export type CartTotals = {
  quantity: number;
  subtotalPaise: number;
  mrpPaise: number;
  savingsPaise: number;
  bundles: BundleLine[];
  /** Applied discount code, when one was accepted. */
  couponCode: string | null;
  discountPaise: number;
  deliveryPaise: number | null;
  deliveryLabel: string;
  freeDeliveryApplied: boolean;
  totalPaise: number | null;
  pin: string;
  pinValid: boolean;
  /** Cheapest per-bar rate currently available, for upsell copy. */
  perBarPaise: number;
};

export function clampQuantity(quantity: number) {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));
}

/**
 * Splits the cart quantity into billable lines.
 *
 * The cart stores a single product with a quantity, so this is one line — but it
 * is priced through `priceForQuantity`, which applies preset pack pricing for
 * 2/3/4 bars and the ₹166/bar ladder above that.
 */
export function bundlePricePaise(quantity: number): { paise: number; bundles: BundleLine[] } {
  const qty = Math.max(0, Math.floor(quantity));
  if (qty === 0) return { paise: 0, bundles: [] };

  const priced = priceForQuantity(qty);
  const preset = getBundleByQuantity(qty);

  return {
    paise: priced.pricePaise,
    bundles: [
      {
        quantity: qty,
        count: 1,
        unitPricePaise: Math.round(priced.pricePaise / qty),
        linePaise: priced.pricePaise,
        label: preset ? preset.title : `${qty} bars`,
      },
    ],
  };
}

export function qualifiesForFreeDelivery(quantity: number) {
  if (!shippingConfig.freeDelivery.enabled) return false;
  return quantity >= FREE_DELIVERY_MIN_BARS;
}

/** Kept for existing call sites; free delivery is decided by bar count alone. */
export function qualifiesForFourBarFreeDelivery(quantity: number) {
  return qualifiesForFreeDelivery(quantity);
}

export function calculateTotals(
  items: CartItem[],
  catalog: Product[],
  destinationPin = "",
  discount?: { couponCode: string | null; discountPaise: number },
): CartTotals {
  const quantity = items.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    return product ? sum + item.quantity : sum;
  }, 0);

  const { paise: subtotalPaise, bundles } = bundlePricePaise(quantity);

  const mrpPaise = items.reduce((sum, item) => {
    const product = catalog.find((entry) => entry.id === item.productId);
    if (!product) return sum;
    return sum + MRP_PER_BAR_PAISE * item.quantity;
  }, 0);

  const pin = normalizePinCode(destinationPin);
  const pinValid = pin ? isValidIndianPin(pin) : false;

  // Discount can never exceed the subtotal.
  const discountPaise = Math.min(Math.max(0, discount?.discountPaise ?? 0), subtotalPaise);

  let deliveryPaise: number | null = null;
  let deliveryLabel = deliveryChargeLabel(quantity, destinationPin);
  let freeDeliveryApplied = false;

  if (quantity === 0) {
    deliveryLabel = "Add bars to see delivery.";
  } else if (qualifiesForFreeDelivery(quantity)) {
    deliveryPaise = 0;
    freeDeliveryApplied = true;
    deliveryLabel = "Free delivery";
  } else {
    deliveryPaise = deliveryChargePaise(quantity, destinationPin);
    deliveryLabel = deliveryChargeLabel(quantity, destinationPin);
  }

  const discountedSubtotal = subtotalPaise - discountPaise;
  const totalPaise =
    quantity === 0 || deliveryPaise === null ? null : discountedSubtotal + deliveryPaise;

  return {
    quantity,
    subtotalPaise,
    mrpPaise,
    savingsPaise: Math.max(0, mrpPaise - subtotalPaise),
    bundles,
    couponCode: discountPaise > 0 ? (discount?.couponCode ?? null) : null,
    discountPaise,
    deliveryPaise,
    deliveryLabel,
    freeDeliveryApplied,
    totalPaise,
    pin: destinationPin,
    pinValid,
    perBarPaise: quantity > 0 ? Math.round((subtotalPaise - discountPaise) / quantity) : 0,
  };
}

/** True when the cart is large enough for the custom ladder to apply. */
export function isCustomLadder(quantity: number) {
  return quantity >= CUSTOM_MIN_QUANTITY;
}

export { CUSTOM_BAR_PAISE, MRP_PER_BAR_PAISE };

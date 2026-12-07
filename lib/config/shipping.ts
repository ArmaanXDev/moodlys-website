import { FREE_DELIVERY_MIN_BARS, SINGLE_BAR_PAISE } from "@/lib/pricing";

export const shippingConfig = {
  deliveryNcrPaise: 4000,
  deliveryRestOfIndiaPaise: 6000,
  /** Legacy keys for any imports still referencing old names */
  deliveryOneOrTwoBarsPaise: 4000,
  deliveryThreeOrMoreBarsPaise: 6000,
  freeDelivery: {
    enabled: true,
    when: "four-or-more-bars" as const,
    minBars: FREE_DELIVERY_MIN_BARS,
    /** Retained for compatibility; free delivery is decided by bar count. */
    minSubtotalPaise: SINGLE_BAR_PAISE * FREE_DELIVERY_MIN_BARS,
  },
  estimatedDeliveryCopy:
    "Typical delivery is 3–7 working days after dispatch, depending on your location and courier.",
} as const;

/** NCR-adjacent PIN prefixes for ₹40 delivery (110 Delhi, 121 Faridabad, etc.). */
export const DELHI_NCR_PIN_PREFIXES = ["110", "121", "122", "201", "124"] as const;

export function normalizePinCode(value: string) {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function isValidIndianPin(value: string) {
  return /^[1-9][0-9]{5}$/.test(normalizePinCode(value));
}

export function isDelhiNcrPin(value: string) {
  const pin = normalizePinCode(value);
  if (!isValidIndianPin(pin)) return false;
  return DELHI_NCR_PIN_PREFIXES.some((prefix) => pin.startsWith(prefix));
}

export function deliveryChargePaise(barCount: number, destinationPin = ""): number | null {
  if (barCount <= 0) return 0;
  if (barCount >= shippingConfig.freeDelivery.minBars) return 0;
  const pin = normalizePinCode(destinationPin);
  if (!isValidIndianPin(pin)) return null;
  if (isDelhiNcrPin(pin)) return shippingConfig.deliveryNcrPaise;
  return shippingConfig.deliveryRestOfIndiaPaise;
}

export function deliveryChargeLabel(barCount: number, destinationPin = ""): string {
  if (barCount <= 0) return "Add bars to see delivery.";
  if (barCount >= shippingConfig.freeDelivery.minBars) {
    return "Free delivery";
  }
  const pin = normalizePinCode(destinationPin);
  if (!isValidIndianPin(pin)) {
    return "Enter your PIN to see delivery.";
  }
  const charge = deliveryChargePaise(barCount, destinationPin);
  if (charge == null) return "Enter your PIN to see delivery.";
  return `Delivery: ₹${charge / 100}`;
}
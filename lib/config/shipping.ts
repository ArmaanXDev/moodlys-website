export const shippingConfig = {
  origin: {
    city: "Bahadurgarh",
    state: "Haryana",
    pin: "124507",
  },
  /** Flat delivery in paise (all India). */
  deliveryOneOrTwoBarsPaise: 6000,
  deliveryThreeOrMoreBarsPaise: 8000,
  freeDelivery: {
    enabled: true,
    when: "four-bar-bundle-only" as const,
  },
  estimatedDeliveryCopy:
    "Orders ship from Bahadurgarh, Haryana. Typical delivery is 3–7 working days after dispatch, depending on your location and courier.",
} as const;

export function normalizePinCode(value: string) {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function isValidIndianPin(value: string) {
  return /^[1-9][0-9]{5}$/.test(normalizePinCode(value));
}

/** Delivery charge from bar count only (not PIN zones). */
export function deliveryChargePaise(barCount: number): number {
  if (barCount <= 0) return 0;
  if (barCount <= 2) return shippingConfig.deliveryOneOrTwoBarsPaise;
  return shippingConfig.deliveryThreeOrMoreBarsPaise;
}

export function deliveryChargeLabel(barCount: number): string {
  if (barCount <= 0) return "Add bars to see delivery.";
  if (barCount <= 2) {
    return `Delivery for ${barCount} bar${barCount === 1 ? "" : "s"}: ₹${shippingConfig.deliveryOneOrTwoBarsPaise / 100} (all India).`;
  }
  return `Delivery for ${barCount} bars: ₹${shippingConfig.deliveryThreeOrMoreBarsPaise / 100} (all India).`;
}

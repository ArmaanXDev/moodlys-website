export type ShippingZone = {
  id: "local" | "ncr" | "india";
  name: string;
  pins: string[];
  pinPrefixes: string[];
  ratePaise: number;
};

export const shippingConfig = {
  origin: {
    city: "Bahadurgarh",
    state: "Haryana",
    pin: "124507",
  },
  /**
   * Set true only after you confirm these rupee amounts against your courier.
   * While false, the storefront labels every quote as a configured estimate.
   */
  ratesVerified: false,
  zones: [
    {
      id: "local",
      name: "Bahadurgarh local",
      pins: ["124507"] as string[],
      pinPrefixes: ["1245"] as string[],
      ratePaise: 8000,
    },
    {
      id: "ncr",
      name: "Delhi NCR",
      pins: [] as string[],
      pinPrefixes: ["11", "121", "122", "201"] as string[],
      ratePaise: 10000,
    },
    {
      id: "india",
      name: "Rest of India",
      pins: [] as string[],
      pinPrefixes: [] as string[],
      ratePaise: 14000,
    },
  ] as ShippingZone[],
  /**
   * Exact 6-digit PIN beats zone prefixes. Example: "110001": 9000
   */
  pinOverrides: {} as Record<string, number>,
  freeDelivery: {
    enabled: true,
    when: "four-bar-bundle-only" as const,
  },
  pinCheckEnabled: true,
  estimatedDeliveryCopy:
    "We pack from Bahadurgarh, Haryana. Delivery time is confirmed after we review your PIN — this site does not promise courier dates.",
};

export type PinQuote =
  | { status: "invalid"; message: string }
  | { status: "need-pin"; message: string }
  | {
      status: "quoted";
      pin: string;
      zoneId: ShippingZone["id"] | "override";
      zoneName: string;
      ratePaise: number;
      estimate: boolean;
      message: string;
    };

export function normalizePinCode(value: string) {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function isValidIndianPin(value: string) {
  return /^[1-9][0-9]{5}$/.test(value);
}

function longestPrefixMatch(pin: string): ShippingZone | null {
  let best: { zone: ShippingZone; length: number } | null = null;
  for (const zone of shippingConfig.zones) {
    if (zone.pins.includes(pin)) {
      return zone;
    }
    for (const prefix of zone.pinPrefixes) {
      if (pin.startsWith(prefix) && (!best || prefix.length > best.length)) {
        best = { zone, length: prefix.length };
      }
    }
  }
  return best?.zone ?? null;
}

export function quotePinRate(raw: string): PinQuote {
  const pin = normalizePinCode(raw);
  if (!pin) {
    return {
      status: "need-pin",
      message: "Enter a PIN code to see delivery charges. We never assume ₹0.",
    };
  }
  if (!isValidIndianPin(pin)) {
    return {
      status: "invalid",
      message: "Enter a valid 6-digit Indian PIN code.",
    };
  }

  const estimateLabel = shippingConfig.ratesVerified
    ? ""
    : " Configured estimate — update lib/config/shipping.ts after you confirm courier rates.";

  if (pin in shippingConfig.pinOverrides) {
    const ratePaise = shippingConfig.pinOverrides[pin];
    return {
      status: "quoted",
      pin,
      zoneId: "override",
      zoneName: "PIN-specific rate",
      ratePaise,
      estimate: !shippingConfig.ratesVerified,
      message: `Delivery to ${pin} is ${formatRupees(ratePaise)}.${estimateLabel}`,
    };
  }

  const matched = longestPrefixMatch(pin);
  const zone = matched ?? shippingConfig.zones.find((entry) => entry.id === "india")!;
  return {
    status: "quoted",
    pin,
    zoneId: zone.id,
    zoneName: zone.name,
    ratePaise: zone.ratePaise,
    estimate: !shippingConfig.ratesVerified,
    message: `Estimated ${zone.name} delivery: ${formatRupees(zone.ratePaise)}.${estimateLabel}`,
  };
}

function formatRupees(paise: number) {
  return `₹${Math.round(paise / 100)}`;
}

export function checkPinCode(raw: string): PinQuote {
  return quotePinRate(raw);
}

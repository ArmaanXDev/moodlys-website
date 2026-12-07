/**
 * Pricing for the single MOODLYS product.
 *
 * Every price in the storefront and — critically — on the server is derived from
 * this file. The server never trusts a client-supplied amount: `/api/orders`
 * re-runs `calculateTotals` from the cart items it receives and charges that.
 *
 * Price ladder. Per-bar cost falls at every step, so the bigger pack is always
 * visibly the better deal and the upsell needs no explaining:
 *
 *   Single   1 bar   ₹179   ₹179.00/bar
 *   Duo      2 bars  ₹339   ₹169.50/bar   (-5.3% vs single)
 *   Trio     3 bars  ₹499   ₹166.33/bar   (-7.1%)
 *   Bundle   4 bars  ₹649   ₹162.25/bar   (-9.4%) + free delivery
 *   5+ bars          ₹160/bar              (-10.6%)
 *
 * History: the bundle was ₹699, which two Duos (₹678) beat outright for the
 * same 4 bars with the same free delivery. ₹679 closed that gap but left the
 * bundle only ₹0.25/bar off a Duo, so the "best value" claim belonged to the
 * Trio instead. ₹649 makes the bundle genuinely cheapest per bar and ₹29 below
 * 2 x Duo, so the ladder rewards the larger order at every step.
 */

export type BundleId = "one" | "two" | "three" | "four";

export type Bundle = {
  id: BundleId;
  quantity: number;
  pricePaise: number;
  title: string;
  /** Short line under the title. */
  subtitle: string;
  /** Badge shown on the card. */
  badge: string;
  featured: boolean;
  defaultSelected?: boolean;
  /** Highlighted in the homepage promo strip. */
  showInHomePromo?: boolean;
};

/** Single-bar price, used for the custom 5+ ladder and as the MRP comparison. */
export const SINGLE_BAR_PAISE = 17900;

/**
 * Per-bar price for 5+ bars.
 *
 * Must stay below the 4-bar bundle rate (₹649 / 4 = ₹162.25), otherwise buying
 * more costs more per bar than the pack you are trying to upsell past.
 * ₹160 keeps the ladder honest all the way up.
 */
export const CUSTOM_BAR_PAISE = 16000;

export const CUSTOM_MIN_QUANTITY = 5;
export const MAX_QUANTITY = 20;

/** Print MRP, used only to show a "you save" comparison. */
export const MRP_PER_BAR_PAISE = 19900;

/** Free delivery kicks in at this many bars. */
export const FREE_DELIVERY_MIN_BARS = 4;

export const productBundles: readonly Bundle[] = [
  {
    id: "one",
    quantity: 1,
    pricePaise: 17900,
    title: "Try Your Mood",
    subtitle: "1 bar · 50g",
    badge: "Single bar",
    featured: false,
    showInHomePromo: true,
  },
  {
    id: "two",
    quantity: 2,
    pricePaise: 33900,
    title: "Double the Mood",
    subtitle: "2 bars · 50g each",
    badge: "Starter",
    featured: false,
    showInHomePromo: true,
  },
  {
    id: "three",
    quantity: 3,
    pricePaise: 49900,
    title: "Moodlys Trio",
    subtitle: "3 bars · 50g each",
    badge: "3 bars",
    featured: false,
    showInHomePromo: true,
  },
  {
    id: "four",
    quantity: 4,
    pricePaise: 64900,
    title: "Study Survivor Bundle",
    subtitle: "4 bars · gift-ready pack",
    badge: "Best value · Free delivery",
    featured: true,
    defaultSelected: true,
    showInHomePromo: true,
  },
] as const;

export function getBundleById(id: string | null | undefined): Bundle | undefined {
  return productBundles.find((bundle) => bundle.id === id);
}

export function getBundleByQuantity(quantity: number): Bundle | undefined {
  return productBundles.find((bundle) => bundle.quantity === quantity);
}

/**
 * Price for N bars, applying the cheapest valid interpretation:
 * preset packs first, then the custom ladder above them.
 *
 * Returns the matched bundle (for display) plus the authoritative amount.
 */
export function priceForQuantity(quantity: number): {
  quantity: number;
  pricePaise: number;
  /** Bundle whose price was used, or null when the per-bar ladder applies. */
  bundle: Bundle | null;
  mrpPaise: number;
  savingsPaise: number;
} {
  const qty = Math.max(0, Math.floor(quantity));
  const mrpPaise = qty * MRP_PER_BAR_PAISE;

  if (qty === 0) {
    return { quantity: 0, pricePaise: 0, bundle: null, mrpPaise: 0, savingsPaise: 0 };
  }

  const preset = getBundleByQuantity(qty);

  // Preset packs win. Below the custom ladder (5 bars) an unpreset quantity is
  // just single bars, so it must never borrow the cheaper bulk rate.
  const pricePaise = preset
    ? preset.pricePaise
    : qty >= CUSTOM_MIN_QUANTITY
      ? qty * CUSTOM_BAR_PAISE
      : qty * SINGLE_BAR_PAISE;

  return {
    quantity: qty,
    pricePaise,
    bundle: preset ?? null,
    mrpPaise,
    savingsPaise: Math.max(0, mrpPaise - pricePaise),
  };
}

/** Human label for a quantity, e.g. "Moodlys Trio" or "7 bars". */
export function quantityLabel(quantity: number): string {
  const preset = getBundleByQuantity(quantity);
  if (preset) return preset.title;
  return `${quantity} ${quantity === 1 ? "bar" : "bars"}`;
}

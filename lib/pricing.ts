/**
 * Pricing for the single MOODLYS product.
 *
 * Every price in the storefront and — critically — on the server is derived from
 * this file. The server never trusts a client-supplied amount: `/api/orders`
 * re-runs `calculateTotals` from the cart items it receives and charges that.
 *
 * Price ladder (per-bar gets cheaper as packs grow, so bigger packs are always
 * the better deal):
 *
 *   Single   1 bar   ₹179   ₹179.00/bar
 *   Duo      2 bars  ₹339   ₹169.50/bar
 *   Trio     3 bars  ₹499   ₹166.33/bar
 *   Bundle   4 bars  ₹679   ₹169.75/bar  (+ free delivery)
 *   5+ bars          ₹166/bar
 *
 * The 4-bar product price is marginally worse per bar than the Trio, but it
 * includes free delivery — so effective cost per bar (product + shipping) still
 * falls at every step: ₹219 → ₹189.50 → ₹179.67 → ₹169.75 → ₹166.
 *
 * The bundle was ₹699 alongside a ₹339 Duo, which let 2 x Duo (₹678) undercut it
 * by ₹21. It is now ₹679, so that arbitrage is closed.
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

/** Per-bar price for 5+ bars. Beats every preset pack, so upsell always pays. */
export const CUSTOM_BAR_PAISE = 16600;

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
    subtitle: "3 bars · best value per bar",
    badge: "Best value",
    featured: false,
    showInHomePromo: true,
  },
  {
    id: "four",
    quantity: 4,
    pricePaise: 67900,
    title: "Study Survivor Bundle",
    subtitle: "4 bars · gift-ready pack",
    badge: "Most popular · Free delivery",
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
  // just single bars, so it must never borrow the cheaper ₹166 bulk rate.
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

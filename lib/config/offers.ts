/**
 * Legacy re-export shim.
 *
 * Pricing now lives in `lib/pricing.ts` (packs) and `lib/coupons.ts` (codes).
 * This module keeps the old `diwaliOffers` / `UNIT_PRICE_PAISE` names working so
 * existing call sites do not break, but every value below is derived from the
 * single source of truth.
 */
import {
  MRP_PER_BAR_PAISE,
  SINGLE_BAR_PAISE,
  productBundles,
  quantityLabel,
  type Bundle,
} from "@/lib/pricing";

export const UNIT_PRICE_PAISE = SINGLE_BAR_PAISE;

export type BundleOffer = {
  id: "one" | "two" | "three" | "four";
  quantity: number;
  pricePaise: number;
  title: string;
  subtitle: string;
  cta: string;
  deliveryNote: string;
  featured: boolean;
  hidden?: boolean;
  defaultSelected?: boolean;
  showInHomePromo?: boolean;
};

function toOffer(bundle: Bundle): BundleOffer {
  return {
    id: bundle.id,
    quantity: bundle.quantity,
    pricePaise: bundle.pricePaise,
    title: bundle.title,
    subtitle: bundle.subtitle,
    cta: `Choose ${bundle.title}`,
    deliveryNote: bundle.quantity >= 4 ? "Free delivery" : "",
    featured: bundle.featured,
    defaultSelected: bundle.defaultSelected,
    showInHomePromo: bundle.showInHomePromo,
  };
}

export const diwaliOffers = {
  enabled: true,
  label: "Choose your pack",
  announcement: "STUDY SURVIVOR — NO SUGAR DARK CHOCOLATE",
  headline: "A little luxury. A little mood.",
  startsAt: "2020-01-01",
  endsAt: "2099-12-31",
  mrpPaisePerBar: MRP_PER_BAR_PAISE,
  freeDeliveryOnFourBarOffer: true,
  festiveEffects: false,
  bundles: productBundles.map(toOffer),
} as const;

export function savingsVsMrpPaise(quantity: number, offerPricePaise: number) {
  return MRP_PER_BAR_PAISE * quantity - offerPricePaise;
}

export function presetBundleTitle(quantity: number): string {
  return quantityLabel(quantity);
}

export function isDiwaliCampaignActive() {
  return false;
}

export function showFestiveUi() {
  return false;
}

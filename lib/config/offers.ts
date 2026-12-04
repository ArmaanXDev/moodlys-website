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
  /** Shown in homepage 3-up promo (matches moodlys.com layout). */
  showInHomePromo?: boolean;
};

export const UNIT_PRICE_PAISE = 17900;

export const diwaliOffers = {
  enabled: true,
  label: "Choose your pack",
  announcement: "STUDY SURVIVOR — NO SUGAR DARK CHOCOLATE",
  headline: "A little luxury. A little mood.",
  startsAt: "2020-01-01",
  endsAt: "2099-12-31",
  mrpPaisePerBar: 19900,
  freeDeliveryOnFourBarOffer: true,
  festiveEffects: false,
  bundles: [
    {
      id: "one",
      quantity: 1,
      pricePaise: UNIT_PRICE_PAISE * 1,
      title: "Try Your Mood",
      subtitle: "₹179 · Zone shipping",
      cta: "Try your mood",
      deliveryNote: "",
      featured: false,
      showInHomePromo: true,
    },
    {
      id: "two",
      quantity: 2,
      pricePaise: UNIT_PRICE_PAISE * 2,
      title: "Double the Mood",
      subtitle: "₹358 · Zone shipping",
      cta: "Double the mood",
      deliveryNote: "",
      featured: false,
      showInHomePromo: true,
    },
    {
      id: "three",
      quantity: 3,
      pricePaise: UNIT_PRICE_PAISE * 3,
      title: "Moodlys Trio",
      subtitle: "₹537 · Zone shipping",
      cta: "Add Moodlys Trio",
      deliveryNote: "",
      featured: false,
      showInHomePromo: false,
    },
    {
      id: "four",
      quantity: 4,
      pricePaise: UNIT_PRICE_PAISE * 4,
      title: "Study Survivor Bundle",
      subtitle: "₹716 · Free delivery · Gift-ready 4-pack",
      cta: "Get Study Survivor Bundle",
      deliveryNote: "",
      featured: true,
      defaultSelected: true,
      showInHomePromo: true,
    },
  ] satisfies BundleOffer[],
} as const;

export function savingsVsMrpPaise(quantity: number, offerPricePaise: number) {
  return diwaliOffers.mrpPaisePerBar * quantity - offerPricePaise;
}

/** Branded bundle name for preset quantities (1–4); falls back to bar count. */
export function presetBundleTitle(quantity: number): string {
  const preset = diwaliOffers.bundles.find((bundle) => bundle.quantity === quantity);
  if (preset) return preset.title;
  return `${quantity} ${quantity === 1 ? "bar" : "bars"}`;
}

export function isDiwaliCampaignActive() {
  if (!diwaliOffers.enabled) return false;
  const today = new Date().toISOString().slice(0, 10);
  return today >= diwaliOffers.startsAt && today <= diwaliOffers.endsAt;
}

export function showFestiveUi() {
  return false;
}
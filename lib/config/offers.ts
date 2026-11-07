export type BundleOffer = {
  id: "one" | "two" | "four";
  quantity: number;
  pricePaise: number;
  title: string;
  subtitle: string;
  cta: string;
  deliveryNote: string;
  featured: boolean;
};

export const diwaliOffers = {
  enabled: true,
  label: "Diwali Special",
  announcement: "MOODLYS DIWALI SPECIAL — A LITTLE LUXURY, A LITTLE MOOD.",
  headline: "A little luxury. A little mood.",
  startsAt: "2026-10-20",
  endsAt: "2026-11-16",
  mrpPaisePerBar: 19900,
  freeDeliveryOnFourBarOffer: true,
  festiveEffects: true,
  bundles: [
    {
      id: "one",
      quantity: 1,
      pricePaise: 14900,
      title: "Try Your First Mood",
      subtitle: "1 chocolate",
      cta: "Shop 1 Bar",
      deliveryNote: "",
      featured: false,
    },
    {
      id: "two",
      quantity: 2,
      pricePaise: 27900,
      title: "Share the Mood",
      subtitle: "2 chocolates",
      cta: "Shop 2 Bars",
      deliveryNote: "",
      featured: false,
    },
    {
      id: "four",
      quantity: 4,
      pricePaise: 54900,
      title: "Gift the Mood",
      subtitle: "4 chocolates",
      cta: "Get the 4-Bar Offer",
      deliveryNote: "",
      featured: true,
    },
  ] satisfies BundleOffer[],
} as const;

export function savingsVsMrpPaise(quantity: number, offerPricePaise: number) {
  return diwaliOffers.mrpPaisePerBar * quantity - offerPricePaise;
}

export function isDiwaliCampaignActive() {
  if (!diwaliOffers.enabled) return false;
  const today = new Date().toISOString().slice(0, 10);
  return today >= diwaliOffers.startsAt && today <= diwaliOffers.endsAt;
}

/** Seasonal festive visuals only — no effect on pricing or cart. */
export function showFestiveUi() {
  return diwaliOffers.festiveEffects && isDiwaliCampaignActive();
}

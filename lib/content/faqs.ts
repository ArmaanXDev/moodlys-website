import { diwaliOffers } from "@/lib/config/offers";
import { formatInrFromPaise } from "@/lib/money";

export type FaqItem = { q: string; a: string };

function bundleAnswer() {
  const fourBar = diwaliOffers.bundles.find((b) => b.id === "four")!;
  return `₹179 per bar — choose Try Your Mood, Double the Mood, Moodly Trio, or the Study Survivor Bundle (4 bars, ${formatInrFromPaise(fourBar.pricePaise)}, pre-selected by default; MRP ${formatInrFromPaise(diwaliOffers.mrpPaisePerBar)} per bar). Free delivery from 4 bars.`;
}

export function getHomeFaqs(): FaqItem[] {
  return [
    {
      q: "What is MOODLYS?",
      a: "MOODLYS is a premium chocolate brand built around the idea that different moods deserve different chocolate experiences. Each bar is imagined with its own name, personality, and flavour.",
    },
    {
      q: "What is Study Survivor?",
      a: "Study Survivor is our first mood: a 50g bar of 58% dark chocolate with Vietnamese coffee flavour, inspired by late-night study sessions, deadlines, and people who keep showing up.",
    },
    {
      q: "What does 58% cocoa mean?",
      a: "It describes the cocoa percentage of this dark chocolate bar. We do not attach health, energy, or concentration claims to that number.",
    },
    {
      q: "What does the chocolate taste like?",
      a: "Dark chocolate with a distinctive Vietnamese coffee flavour. The pack describes it as bold, smooth, and awake — a coffee-inspired taste, not a health product.",
    },
    {
      q: "What is the net weight?",
      a: "50g.",
    },
    {
      q: "How do bundles work?",
      a: bundleAnswer(),
    },
    {
      q: "When is delivery free?",
      a: "Nationwide free delivery when your cart has 4 or more bars (₹716+). Below that, delivery is ₹40 (Delhi NCR) or ₹60 (rest of India) depending on your delivery PIN at checkout.",
    },
    {
      q: "How can I place an order?",
      a: "Add Study Survivor to your cart and continue to guest checkout — Google sign-in is optional. Enter your delivery PIN and address, then pay online when Razorpay is enabled.",
    },
    {
      q: "How can retailers enquire about wholesale pricing?",
      a: "Use the wholesale page on this site. We reply after reviewing your enquiry.",
    },
  ];
}

/** High-intent buyer questions for the product page and FAQ schema. */
export function getProductFaqs(): FaqItem[] {
  const pick = new Set([
    "What is Study Survivor?",
    "What does 58% cocoa mean?",
    "What is the net weight?",
    "How do bundles work?",
    "When is delivery free?",
    "How can I place an order?",
  ]);
  return getHomeFaqs().filter((item) => pick.has(item.q));
}

export function buildFaqPageSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
import { formatInrFromPaise } from "@/lib/money";
import { siteConfig } from "@/lib/config/site";
import { shippingConfig } from "@/lib/config/shipping";
import { MRP_PER_BAR_PAISE, SINGLE_BAR_PAISE, getBundleById } from "@/lib/pricing";

export type FaqItem = { q: string; a: string };

function bundleAnswer() {
  const duo = getBundleById("two")!;
  const trio = getBundleById("three")!;
  const bundle = getBundleById("four")!;
  return (
    `Single bars are ${formatInrFromPaise(SINGLE_BAR_PAISE)} (MRP ${formatInrFromPaise(MRP_PER_BAR_PAISE)}). ` +
    `Save more with packs: ${duo.title} ${formatInrFromPaise(duo.pricePaise)} (${duo.quantity} bars), ` +
    `${trio.title} ${formatInrFromPaise(trio.pricePaise)} (${trio.quantity} bars), or the ` +
    `${bundle.title} ${formatInrFromPaise(bundle.pricePaise)} (${bundle.quantity} bars, free delivery, pre-selected). ` +
    `Free delivery from ${shippingConfig.freeDelivery.minBars} bars. First order? Use code FIRSTMOOD for ₹25 off orders of ₹358 or more.`
  );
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
      a: `Nationwide free delivery when your cart has ${shippingConfig.freeDelivery.minBars} or more bars. Below that, delivery is ₹40 (Delhi NCR) or ₹60 (rest of India) depending on your delivery PIN at checkout.`,
    },
    {
      q: "How can I place an order?",
      a: "Add Study Survivor to your cart and continue to guest checkout — Google sign-in is optional. Enter your delivery PIN and address, then pay online (UPI/cards) or choose Cash on Delivery. Track with your MD### reference plus email or mobile — no account required.",
    },
    {
      q: "How can retailers enquire about wholesale pricing?",
      a: "Use the wholesale page on this site. We reply after reviewing your enquiry.",
    },
  ];
}

/** High-intent buyer questions for the product page and FAQ schema. */
export function getProductFaqs(): FaqItem[] {
  return [
    {
      q: "What is Study Survivor?",
      a: "A 50g bar of 58% dark couverture chocolate with Vietnamese coffee flavour — for late nights, desks, and thoughtful gifts.",
    },
    {
      q: "Does it contain sugar? What is maltitol?",
      a: "There is no added sugar. The bar is sweetened with maltitol (a polyol). Added sugars are 0.00 g per serving as printed on the pack.",
    },
    {
      q: "What are the ingredients and allergens?",
      a: "Cocoa mass, cocoa butter, coffee, maltitol, and sunflower lecithin (INS 322). Made in a facility that processes tree nuts and milk solids. Full list and FSSAI licence are on the pack and in Ingredients below.",
    },
    {
      q: "What is the shelf life and how should I store it?",
      a: "Best before 9 months from the date of manufacture. Store in a cool, hygienic, dry place at about 20–25°C. Heat and humidity may cause a whitish bloom without affecting fitness for consumption.",
    },
    {
      q: "What if it arrives melted or damaged in hot weather?",
      a: "We take care in packing. For damage in transit, send unboxing video proof within 48 hours to our contact email or phone — we replace damaged packs as per our returns policy. In hot weather, refrigerate briefly before opening if soft.",
    },
    {
      q: "How do bundles and free delivery work?",
      a: bundleAnswer(),
    },
    {
      q: "How long does shipping take? Is COD available?",
      a: `${shippingConfig.estimatedDeliveryCopy} Cash on Delivery (COD) is available at checkout, along with UPI and cards via Razorpay.`,
    },
    {
      q: "How do returns and replacements work?",
      a: `Sales of food products are final except for damage in transit with video proof of unboxing within 48 hours. Details: ${siteConfig.url}/returns. Contact ${siteConfig.contactEmail}.`,
    },
    {
      q: "How can I track my order without logging in?",
      a: "Use Track order with your MD### reference from the confirmation email plus the email or mobile used at checkout. No account required.",
    },
  ];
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
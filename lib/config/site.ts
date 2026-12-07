const defaultContactPhone = "+918168339815";

function digitsOnly(value: string) {
  return value.replace(/[^\d]/g, "");
}

/** Vercel often has contact phone but not NEXT_PUBLIC_WHATSAPP_NUMBER — fall back so the widget still shows. */
function resolveWhatsAppNumber() {
  const explicit = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  if (explicit) return explicit;
  const fromPhone = digitsOnly(
    process.env.NEXT_PUBLIC_CONTACT_PHONE || defaultContactPhone,
  );
  if (fromPhone.length >= 10) return fromPhone;
  return "918168339815";
}

function resolvePublicSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    try {
      const host = new URL(fromEnv).hostname.toLowerCase();
      if (host.endsWith(".vercel.app") || host === "vercel.app") {
        return "https://www.moodlys.com";
      }
      if (host === "moodlys.com") {
        return "https://www.moodlys.com";
      }
      return fromEnv.replace(/\/$/, "");
    } catch {
      /* fall through */
    }
  }
  return "https://www.moodlys.com";
}

export const siteConfig = {
  name: "MOODLYS",
  legalName: "MOODLYS",
  tagline: "Your mood. Your moment.",
  seoTitle: "MOODLYS | No Sugar Dark Chocolate",
  announcement: "STUDY SURVIVOR — NO SUGAR DARK CHOCOLATE",
  description:
    "Shop MOODLYS Study Survivor — 58% no-sugar dark chocolate with Vietnamese coffee flavour. From ₹179 per bar, with packs from ₹339 and free delivery on 4+ bars. Order online across India.",
  url: resolvePublicSiteUrl(),
  instagramHandle: "@hey.moodlys",
  instagramUrl:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
    "https://www.instagram.com/hey.moodlys/",
  whatsappNumber: resolveWhatsAppNumber(),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "officialmoodlys@gmail.com",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || defaultContactPhone,
  currency: "INR" as const,
  locale: "en-IN",
} as const;

/**
 * The one purchasable product. Every "Shop" call-to-action points here directly
 * rather than at /shop, which only redirects — a redirect hop costs the shopper
 * a round-trip and costs us a needless server request.
 */
export const PRODUCT_PATH = "/product/study-survivor";

/**
 * Header nav is the same on every route. It used to collapse to a 2-item
 * "purchase focus" list on /product and /checkout, which — combined with the
 * /shop → /product redirect — meant clicking "Shop" hid Our Story, Wholesale,
 * and Contact on the very page that link leads to.
 */
export const navigation = [
  { href: "/", label: "Home" },
  { href: PRODUCT_PATH, label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track-order", label: "Track order" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNavigation = [
  { href: PRODUCT_PATH, label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/exam-study-snacks", label: "Study snacks" },
  { href: "/chocolate-gifts", label: "Chocolate gifts" },
  { href: "/journal", label: "Journal" },
  { href: "/track-order", label: "Track order" },
  { href: "/wholesale", label: "Wholesale Enquiries" },
  { href: "/contact", label: "Contact" },
] as const;

export const policyLinks = [
  { href: "/shipping-policy", label: "Shipping policy" },
  { href: "/returns", label: "Returns policy" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
] as const;

export const defaultWhatsAppMessage = `Hello MOODLYS,
I'd like to ask about Study Survivor, bundles, delivery, or wholesale.`;

export function isWhatsAppConfigured() {
  return Boolean(siteConfig.whatsappNumber.trim());
}

export function whatsappLink(message?: string) {
  const number = siteConfig.whatsappNumber.replace(/[^\d]/g, "");
  if (!number) return "";
  const text = message ?? defaultWhatsAppMessage;
  const params = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${params}`;
}

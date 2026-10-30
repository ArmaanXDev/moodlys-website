export const siteConfig = {
  name: "MOODLYS",
  legalName: "MOODLYS",
  tagline: "Your mood. Your moment.",
  announcement: "MOODLYS DIWALI SPECIAL — A LITTLE LUXURY, A LITTLE MOOD.",
  description:
    "MOODLYS is a premium Indian chocolate brand built around moods. Study Survivor is 58% dark chocolate with Vietnamese coffee flavour.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://moodlys.com",
  instagramHandle: "@hey.moodlys",
  instagramUrl:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
    "https://www.instagram.com/hey.moodlys/",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "officialmoodlys@gmail.com",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+918168339815",
  currency: "INR" as const,
  locale: "en-IN",
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/#diwali-offers", label: "Diwali Offers" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNavigation = [
  { href: "/shop", label: "Shop" },
  { href: "/our-story", label: "Our Story" },
  { href: "/#diwali-offers", label: "Diwali Offers" },
  { href: "/wholesale", label: "Wholesale Enquiries" },
  { href: "/contact", label: "Contact" },
] as const;

export const policyLinks = [
  { href: "/shipping-policy", label: "Shipping policy" },
  { href: "/returns", label: "Return and refund policy" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
] as const;

export const defaultWhatsAppMessage = `Hello MOODLYS,
I'd like to ask about Study Survivor, Diwali offers, delivery charges, or wholesale.`;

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

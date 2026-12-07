import "./globals.css";

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import localFont from "next/font/local";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsScripts";
import { GoogleTagManagerBody, GoogleTagManagerHead } from "@/components/analytics/GoogleTagManager";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteShell } from "@/components/layout/SiteShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { brandWordmark } from "@/lib/brand/wordmark";
import { siteConfig } from "@/lib/config/site";
import { defaultOpenGraphImage } from "@/lib/seo/social";

/**
 * Only weights that actually render are loaded. Nothing in the app pairs
 * `font-display` with semibold/bold, so 600 and 700 were ~64 kB of dead font.
 */
const display = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400"],
  display: "swap",
  adjustFontFallback: true,
});

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: true,
});

/**
 * Self-hosted (was a CSS `@import` of @fontsource, which is render-blocking and
 * cannot be preloaded). Only the latin subset ships — the v0.3em Vietnamese and
 * latin-ext ranges were downloaded CSS with zero usage on this site.
 */
const script = localFont({
  src: "./fonts/dancing-script-latin-400.woff2",
  variable: "--font-script",
  weight: "400",
  style: "normal",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.seoTitle,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.seoTitle,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
    images: [defaultOpenGraphImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.seoTitle,
    description: siteConfig.description,
    images: [defaultOpenGraphImage.url],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: [{ url: "/apple-touch-icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${display.variable} ${sans.variable} ${script.variable}`}
      suppressHydrationWarning
    >
      <head>
        <GoogleTagManagerHead />
      </head>
      <body className="min-h-screen font-sans" suppressHydrationWarning>
        <GoogleTagManagerBody />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: siteConfig.name,
            legalName: siteConfig.legalName,
            url: siteConfig.url,
            logo: `${siteConfig.url}${brandWordmark.header.src}`,
            email: siteConfig.contactEmail,
            slogan: siteConfig.tagline,
            sameAs: [siteConfig.instagramUrl],
          }}
        />
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
        <AnalyticsScripts />
      </body>
    </html>
  );
}

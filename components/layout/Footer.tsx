import Image from "next/image";
import Link from "next/link";
import { GmailIcon } from "@/components/ui/GmailIcon";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { PhoneBrandIcon } from "@/components/ui/PhoneBrandIcon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { brandWordmark } from "@/lib/brand/wordmark";
import {
  footerNavigation,
  isWhatsAppConfigured,
  policyLinks,
  siteConfig,
  whatsappLink,
} from "@/lib/config/site";

export function Footer() {
  return (
    <footer className="border-t border-cream/10 bg-[var(--color-cocoa)] text-cream">
      <div className="container-wide grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Image
            src={brandWordmark.footer.src}
            alt="MOODLYS"
            width={brandWordmark.footer.width}
            height={brandWordmark.footer.height}
            className="h-9 w-auto max-w-[10rem]"
          />
          <p className="mt-5 max-w-sm text-sm leading-7 text-cream/75">
            Chocolate for your moods, moments, study breaks, and everyday
            indulgence. {siteConfig.tagline}
          </p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2">
            {footerNavigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-cream/80 hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
            <li>
              <a
                href={siteConfig.instagramUrl}
                className="inline-flex items-center gap-2 hover:text-gold"
                target="_blank"
                rel="noreferrer"
              >
                <InstagramIcon size={20} className="shrink-0" />
                {siteConfig.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="inline-flex items-center gap-2 hover:text-gold"
              >
                <GmailIcon size={20} className="shrink-0" />
                {siteConfig.contactEmail}
              </a>
            </li>
            {isWhatsAppConfigured() ? (
              <li>
                <a
                  href={whatsappLink()}
                  className="inline-flex items-center gap-2 hover:text-gold"
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon size={20} variant="brand" className="shrink-0" />
                  Chat on WhatsApp
                </a>
              </li>
            ) : null}
            {siteConfig.contactPhone ? (
              <li>
                <a
                  href={`tel:${siteConfig.contactPhone}`}
                  className="inline-flex items-center gap-2 hover:text-gold"
                >
                  <PhoneBrandIcon size={20} className="shrink-0" />
                  {siteConfig.contactPhone}
                </a>
              </li>
            ) : (
              <li className="inline-flex items-center gap-2 text-cream/50">
                <PhoneBrandIcon size={20} className="shrink-0" />
                Phone number pending
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-wide flex flex-col gap-4 py-6 text-xs text-cream/55 md:flex-row md:items-center md:justify-between">
          <p>© 2026 {siteConfig.legalName}. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {policyLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

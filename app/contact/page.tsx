import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { isWhatsAppConfigured, siteConfig, whatsappLink } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to MOODLYS about orders, gifting, or questions about Study Survivor.",
};

export default function ContactPage() {
  return (
    <section className="container-wide grid gap-12 py-16 lg:grid-cols-2 lg:py-24">
      <Reveal>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 font-display text-5xl text-cocoa">Write to us.</h1>
        <p className="mt-4 max-w-md text-ink/70">
          Questions about Study Survivor, delivery, or a gift? Send a note. Wholesale partners can
          use the dedicated enquiry page.
        </p>
        <ul className="mt-8 space-y-2 text-sm text-ink/70">
          <li>
            Instagram:{" "}
            <a className="text-cocoa underline decoration-gold underline-offset-4" href={siteConfig.instagramUrl}>
              {siteConfig.instagramHandle}
            </a>
          </li>
          <li>
            Email:{" "}
            <a className="text-cocoa underline decoration-gold underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
              {siteConfig.contactEmail}
            </a>
          </li>
          {isWhatsAppConfigured() ? (
            <li>
              WhatsApp:{" "}
              <a
                className="text-cocoa underline decoration-gold underline-offset-4"
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
              >
                Message us on WhatsApp
              </a>
            </li>
          ) : null}
          {siteConfig.contactPhone ? (
            <li>
              Call:{" "}
              <a className="text-cocoa underline decoration-gold underline-offset-4" href={`tel:${siteConfig.contactPhone}`}>
                {siteConfig.contactPhone}
              </a>
            </li>
          ) : null}
        </ul>
      </Reveal>
      <Reveal delay={80}>
      <ContactForm />
      </Reveal>
    </section>
  );
}

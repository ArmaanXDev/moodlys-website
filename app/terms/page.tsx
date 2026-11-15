import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "Terms for using the MOODLYS website and placing orders.",
};

export default function TermsPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <Reveal>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Terms and conditions</h1>
      <p className="mt-4 text-sm text-ink/55">Last updated: November 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          These terms apply when you use {siteConfig.url} (the “Site”) operated by {siteConfig.legalName}{" "}
          (“MOODLYS”, “we”, “us”). By browsing or placing an order, you agree to these terms.
        </p>
        <h2 className="font-display text-xl text-cocoa">Products and pricing</h2>
        <p>
          Product descriptions, images, and prices on the Site are for information. We may correct
          errors in pricing or descriptions before accepting an order. Diwali and other promotional
          prices apply only while shown on the Site.
        </p>
        <h2 className="font-display text-xl text-cocoa">Orders and payment</h2>
        <p>
          An order is confirmed when payment is successfully completed through our payment partner
          (or when we explicitly confirm an order placed through another channel we approve). We may
          refuse or cancel an order if stock is unavailable, payment fails, or we suspect fraud.
        </p>
        <h2 className="font-display text-xl text-cocoa">Delivery</h2>
        <p>
          Delivery charges and timelines are described in our{" "}
          <a className="underline decoration-gold underline-offset-4" href="/shipping-policy">
            shipping policy
          </a>
          . You are responsible for providing an accurate address, PIN code, and contact number.
        </p>
        <h2 className="font-display text-xl text-cocoa">Returns</h2>
        <p>
          Food products are subject to our{" "}
          <a className="underline decoration-gold underline-offset-4" href="/returns">
            returns policy
          </a>
          . There is no general right of return after delivery.
        </p>
        <h2 className="font-display text-xl text-cocoa">Use of the Site</h2>
        <p>
          Do not misuse the Site, attempt unauthorised access, or use our content for commercial
          purposes without permission. Product names and branding belong to MOODLYS.
        </p>
        <h2 className="font-display text-xl text-cocoa">Limitation of liability</h2>
        <p>
          To the extent permitted by law, MOODLYS is not liable for indirect or consequential loss.
          Our total liability for any order is limited to the amount you paid for that order.
        </p>
        <h2 className="font-display text-xl text-cocoa">Governing law</h2>
        <p>
          These terms are governed by the laws of India. Courts at Gurgaon, Haryana shall have
          jurisdiction, subject to applicable consumer protection laws.
        </p>
        <h2 className="font-display text-xl text-cocoa">Contact</h2>
        <p>
          Questions:{" "}
          <a className="underline decoration-gold underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>
          .
        </p>
      </div>
      </Reveal>
    </article>
  );
}

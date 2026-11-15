import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Returns policy",
  description: "MOODLYS returns and refunds for FSSAI-licensed food products.",
};

export default function ReturnsPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <Reveal>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Returns &amp; refunds</h1>
      <p className="mt-4 text-sm text-cocoa/55">Last updated: November 2026</p>
      <div className="mt-8 space-y-6 text-sm leading-8 text-cocoa/80">
        <p>
          As MOODLYS provides premium FSSAI consumable food products,{" "}
          <strong className="text-cocoa">all sales are final</strong>. We do not accept returns or offer
          refunds for change of mind, opened products, or products stored incorrectly after delivery.
        </p>
        <p>
          Returns or refunds are{" "}
          <strong className="text-cocoa">only processed if the product is damaged in transit</strong>{" "}
          and the claim is accompanied by{" "}
          <strong className="text-cocoa">video proof of unboxing</strong> sent within 48 hours of delivery
          to{" "}
          <a className="text-gold underline underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>{" "}
          or customer care at{" "}
          <a className="text-gold underline underline-offset-4" href={`tel:${siteConfig.contactPhone}`}>
            {siteConfig.contactPhone}
          </a>
          .
        </p>
      </div>
      </Reveal>
    </article>
  );
}
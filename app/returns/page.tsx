import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Returns policy",
  description: "MOODLYS returns and refunds for food products sold online.",
};

export default function ReturnsPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Returns policy</h1>
      <p className="mt-4 text-sm text-ink/55">Last updated: November 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          MOODLYS sells sealed food products. For hygiene and safety,{" "}
          <strong>we do not accept returns or offer refunds</strong> once an order has been delivered,
          except as stated below.
        </p>
        <h2 className="font-display text-xl text-cocoa">Damaged or wrong delivery</h2>
        <p>
          If your order arrives clearly damaged in transit, or you receive the wrong product, contact
          us within <strong>48 hours</strong> of delivery with your order ID, photos of the package and
          product, and a short description. We will review the case and, if confirmed, arrange a
          replacement or refund at our discretion.
        </p>
        <h2 className="font-display text-xl text-cocoa">What we cannot refund</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Change of mind or taste preference after delivery.</li>
          <li>Products that have been opened, consumed, or stored incorrectly.</li>
          <li>Delays caused by incorrect address or PIN provided at checkout.</li>
        </ul>
        <h2 className="font-display text-xl text-cocoa">How to reach us</h2>
        <p>
          Email{" "}
          <a className="underline decoration-gold underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>{" "}
          with your mobile number and order details. Refunds, when approved, are processed to the
          original payment method within a reasonable time.
        </p>
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import { shippingConfig } from "@/lib/config/shipping";
import { diwaliOffers } from "@/lib/config/offers";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Shipping policy",
  description: "How MOODLYS ships Study Survivor and other orders across India.",
};

export default function ShippingPolicyPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Shipping policy</h1>
      <p className="mt-4 text-sm text-ink/55">Last updated: November 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          MOODLYS ({siteConfig.legalName}) packs online orders from {shippingConfig.origin.city},{" "}
          {shippingConfig.origin.state} (PIN {shippingConfig.origin.pin}).
        </p>
        <h2 className="font-display text-xl text-cocoa">Delivery charges</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Orders of <strong>1 or 2 bars</strong>: ₹
            {shippingConfig.deliveryOneOrTwoBarsPaise / 100} delivery (all India).
          </li>
          <li>
            Orders of <strong>3 or more bars</strong>: ₹
            {shippingConfig.deliveryThreeOrMoreBarsPaise / 100} delivery (all India).
          </li>
          <li>
            While the Diwali campaign is active, orders that are{" "}
            <strong>only 4-bar bundles</strong> (4, 8, 12 bars, and so on) qualify for{" "}
            <strong>free delivery</strong>
            {diwaliOffers.freeDeliveryOnFourBarOffer ? "" : " when that offer is enabled on the site"}.
          </li>
        </ul>
        <h2 className="font-display text-xl text-cocoa">Dispatch and delivery time</h2>
        <p>{shippingConfig.estimatedDeliveryCopy}</p>
        <p>
          We use courier partners. You will receive tracking details by SMS or email when your order
          is dispatched, when contact details are provided at checkout.
        </p>
        <h2 className="font-display text-xl text-cocoa">Address and PIN</h2>
        <p>
          Enter a complete delivery address and a valid 6-digit PIN code at checkout. We cannot ship
          without a correct PIN and phone number.
        </p>
        <h2 className="font-display text-xl text-cocoa">Questions</h2>
        <p>
          For shipping help, contact{" "}
          <a className="underline decoration-gold underline-offset-4" href={`mailto:${siteConfig.contactEmail}`}>
            {siteConfig.contactEmail}
          </a>{" "}
          or use the{" "}
          <a className="underline decoration-gold underline-offset-4" href="/contact">
            contact page
          </a>
          .
        </p>
      </div>
    </article>
  );
}

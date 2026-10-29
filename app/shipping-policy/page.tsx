import type { Metadata } from "next";
import { PolicyNotice } from "@/components/legal/PolicyNotice";
import { shippingConfig } from "@/lib/config/shipping";
import { formatInrFromPaise } from "@/lib/money";
import { diwaliOffers } from "@/lib/config/offers";

export const metadata: Metadata = {
  title: "Shipping policy",
  description: "Draft shipping policy for MOODLYS. Requires legal review before publication.",
};

export default function ShippingPolicyPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16">
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">Shipping policy</h1>
      <div className="mt-6">
        <PolicyNotice />
      </div>
      <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75">
        <p>
          Orders are packed from {shippingConfig.origin.city}, {shippingConfig.origin.state} (
          {shippingConfig.origin.pin}).
        </p>
        <p>{shippingConfig.estimatedDeliveryCopy}</p>
        <p>
          Delivery charges are quoted from your PIN using zones and optional PIN overrides in{" "}
          <code>lib/config/shipping.ts</code>. Current configured estimates
          {shippingConfig.ratesVerified ? "" : " (not yet marked as courier-verified)"}:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          {shippingConfig.zones.map((zone) => (
            <li key={zone.id}>
              {zone.name}: {formatInrFromPaise(zone.ratePaise)}
            </li>
          ))}
        </ul>
        <p>
          Exact PIN overrides beat zone prefixes. Add a PIN in <code>pinOverrides</code> when you
          have a specific rate.
        </p>
        <p>
          Free delivery applies only to the 4-bar Diwali offer (quantities that are multiples of 4)
          while {diwaliOffers.freeDeliveryOnFourBarOffer ? "that campaign flag is on" : "disabled"}.
          One-bar and two-bar orders always pay the quoted delivery charge.
        </p>
      </div>
    </article>
  );
}

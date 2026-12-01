import Link from "next/link";
import { PaymentLogos } from "@/components/checkout/PaymentLogos";
import { formatInrFromPaise } from "@/lib/money";
import { shippingConfig } from "@/lib/config/shipping";

export function PurchaseTrustStrip() {
  return (
    <div className="space-y-3 rounded-xl border border-cocoa/10 bg-beige/30 px-4 py-4 text-sm text-cocoa/80">
      <p>
        <span className="font-medium text-cocoa">Delivery:</span>{" "}
        {shippingConfig.estimatedDeliveryCopy}
      </p>
      <p>
        <span className="font-medium text-cocoa">Shipping:</span>{" "}
        {formatInrFromPaise(shippingConfig.deliveryNcrPaise)} Delhi NCR ·{" "}
        {formatInrFromPaise(shippingConfig.deliveryRestOfIndiaPaise)} rest of India ·{" "}
        <span className="text-gold">free on 4+ bars</span>
      </p>
      <p>
        <span className="font-medium text-cocoa">Pay:</span> UPI, cards, or Cash on Delivery
        (COD).
      </p>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <PaymentLogos />
      </div>
      <p className="text-xs leading-6 text-cocoa/65">
        Damaged in transit? We replace with unboxing video proof within 48 hours.{" "}
        <Link href="/returns" className="text-gold underline underline-offset-4">
          Returns policy
        </Link>
        .{" "}
        <Link href="/track-order" className="text-gold underline underline-offset-4">
          Track guest orders
        </Link>{" "}
        with your MD### ref + email or mobile — no account required.
      </p>
    </div>
  );
}
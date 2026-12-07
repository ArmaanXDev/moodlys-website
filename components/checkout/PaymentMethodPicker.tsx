"use client";

import { PaymentLogos } from "@/components/checkout/PaymentLogos";
import { isPaymentReady } from "@/lib/config/payments";

export type CheckoutPaymentMethod = "razorpay" | "cod";

type PaymentMethodPickerProps = {
  value: CheckoutPaymentMethod;
  onChange: (method: CheckoutPaymentMethod) => void;
};

/**
 * Payment method chooser.
 *
 * Razorpay is only rendered when it is actually configured. Previously the
 * option always appeared — even with no keys present — so a shopper could select
 * "Razorpay Secure", submit, and instead get a WhatsApp enquiry. Offering a
 * payment method that cannot work is worse than not offering it.
 */
export function PaymentMethodPicker({ value, onChange }: PaymentMethodPickerProps) {
  const razorpayAvailable = isPaymentReady();
  // Guard against a stale "razorpay" selection when the keys are absent.
  const selected = razorpayAvailable ? value : "cod";

  if (!razorpayAvailable) {
    return (
      <section className="space-y-3">
        <h2 className="font-display text-xl text-cocoa">Payment</h2>
        <div className="rounded-md border border-cocoa/15 bg-white p-4 shadow-sm">
          <p className="text-sm text-cocoa">Cash on Delivery (COD)</p>
          <p className="mt-1 text-sm text-ink/60">
            Online payment is not available right now. We&apos;ll confirm your order by email or
            WhatsApp, and you pay the courier when it arrives.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl text-cocoa">Payment</h2>
      <p className="text-sm text-ink/60">All transactions are secure and encrypted.</p>
      <div className="overflow-visible rounded-md border border-cocoa/15 bg-white shadow-sm">
        <label
          className={`relative z-0 flex cursor-pointer items-center justify-between gap-3 overflow-visible border-b border-cocoa/10 px-4 py-3 transition-colors ${
            selected === "razorpay"
              ? "border-sky-400/50 bg-sky-50/80 ring-1 ring-inset ring-sky-400/35"
              : ""
          }`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <input
              type="radio"
              name="payment"
              checked={selected === "razorpay"}
              onChange={() => onChange("razorpay")}
              className="accent-sky-600"
            />
            <span className="text-sm text-cocoa">
              Razorpay Secure{" "}
              <span className="text-ink/55">(UPI, Card, Int&apos;l Card, Apple Pay)</span>
            </span>
          </span>
          <PaymentLogos />
        </label>
        {selected === "razorpay" ? (
          <p className="border-b border-cocoa/10 bg-sky-50/50 px-4 py-3 text-sm text-ink/70">
            You&apos;ll be redirected to Razorpay Secure (UPI, Card, Int&apos;l Card, Apple Pay) to
            complete your purchase.
          </p>
        ) : null}
        <label
          className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors ${
            selected === "cod" ? "bg-beige/30 ring-1 ring-inset ring-cocoa/15" : ""
          }`}
        >
          <input
            type="radio"
            name="payment"
            checked={selected === "cod"}
            onChange={() => onChange("cod")}
            className="accent-cocoa"
          />
          <span className="text-sm text-cocoa">Cash on Delivery (COD)</span>
        </label>
        {selected === "cod" ? (
          <p className="border-t border-cocoa/10 bg-beige/20 px-4 py-3 text-sm text-ink/70">
            Pay the courier when your Study Survivor pack arrives. We&apos;ll confirm your order by
            email or SMS.
          </p>
        ) : null}
      </div>
    </section>
  );
}

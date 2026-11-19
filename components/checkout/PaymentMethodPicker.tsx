"use client";

import { PaymentLogos } from "@/components/checkout/PaymentLogos";

export type CheckoutPaymentMethod = "razorpay" | "cod";

type PaymentMethodPickerProps = {
  value: CheckoutPaymentMethod;
  onChange: (method: CheckoutPaymentMethod) => void;
};

export function PaymentMethodPicker({ value, onChange }: PaymentMethodPickerProps) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl text-cocoa">Payment</h2>
      <p className="text-sm text-ink/60">All transactions are secure and encrypted.</p>
      <div className="overflow-visible rounded-md border border-cocoa/15 bg-white shadow-sm">
        <label
          className={`relative z-0 flex cursor-pointer items-center justify-between gap-3 overflow-visible border-b border-cocoa/10 px-4 py-3 transition-colors ${
            value === "razorpay" ? "border-sky-400/50 bg-sky-50/80 ring-1 ring-inset ring-sky-400/35" : ""
          }`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <input
              type="radio"
              name="payment"
              checked={value === "razorpay"}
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
        {value === "razorpay" ? (
          <p className="border-b border-cocoa/10 bg-sky-50/50 px-4 py-3 text-sm text-ink/70">
            You&apos;ll be redirected to Razorpay Secure (UPI, Card, Int&apos;l Card, Apple Pay) to
            complete your purchase.
          </p>
        ) : null}
        <label
          className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors ${
            value === "cod" ? "bg-beige/30 ring-1 ring-inset ring-cocoa/15" : ""
          }`}
        >
          <input
            type="radio"
            name="payment"
            checked={value === "cod"}
            onChange={() => onChange("cod")}
            className="accent-cocoa"
          />
          <span className="text-sm text-cocoa">Cash on Delivery (COD)</span>
        </label>
        {value === "cod" ? (
          <p className="border-t border-cocoa/10 bg-beige/20 px-4 py-3 text-sm text-ink/70">
            Pay the courier when your Study Survivor pack arrives. We&apos;ll confirm your order by
            email or SMS.
          </p>
        ) : null}
      </div>
    </section>
  );
}
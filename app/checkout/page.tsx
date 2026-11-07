import type { Metadata } from "next";
import Script from "next/script";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { RAZORPAY_CHECKOUT_SCRIPT } from "@/lib/config/payments";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Checkout for Study Survivor. Payment is taken only when Razorpay is connected and verifies the charge.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="container-wide py-10 sm:py-16 lg:py-24">
      <Script src={RAZORPAY_CHECKOUT_SCRIPT} strategy="afterInteractive" />
      <CheckoutForm />
    </section>
  );
}

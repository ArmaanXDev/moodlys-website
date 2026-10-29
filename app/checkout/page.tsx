import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Checkout for Study Survivor. Payment is taken only when Razorpay is connected and verifies the charge.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="container-wide py-10 sm:py-16 lg:py-24">
      <CheckoutForm />
    </section>
  );
}

import type { Metadata } from "next";
import Script from "next/script";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { RAZORPAY_CHECKOUT_SCRIPT } from "@/lib/config/payments";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Checkout for Study Survivor. Payment is taken only when Razorpay is connected and verifies the charge.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      redirect("/login?next=/checkout");
    }
  }

  return (
    <section className="container-wide py-10 sm:py-16 lg:py-24">
      <Script src={RAZORPAY_CHECKOUT_SCRIPT} strategy="afterInteractive" />
      <CheckoutForm />
    </section>
  );
}

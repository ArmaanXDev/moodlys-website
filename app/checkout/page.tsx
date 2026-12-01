import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { GuestCheckoutBanner } from "@/components/checkout/GuestCheckoutBanner";
import { brandWordmark } from "@/lib/brand/wordmark";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Guest checkout for Study Survivor. Pay with Razorpay when connected.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-cocoa/10 bg-cream">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center" aria-label="MOODLYS home">
            <Image
              src={brandWordmark.header.src}
              alt="MOODLYS"
              width={brandWordmark.header.width}
              height={brandWordmark.header.height}
              sizes="143px"
              className="h-8 w-auto max-w-[9.5rem] sm:h-9"
            />
          </Link>
          <Link
            href="/cart"
            className="text-sm font-medium tracking-wide text-cocoa underline-offset-4 hover:text-gold hover:underline"
          >
            Cart
          </Link>
        </div>
      </header>
      <CheckoutForm />
    </div>
  );
}
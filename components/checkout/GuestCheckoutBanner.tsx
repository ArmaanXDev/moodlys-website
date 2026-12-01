import Link from "next/link";

export function GuestCheckoutBanner() {
  return (
    <div className="border-b border-gold/25 bg-beige/50">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <p className="text-sm leading-6 text-cocoa/85">
          <span className="font-medium text-cocoa">Guest checkout</span> — no account needed. Enter
          your email and address, then pay with UPI, card, or COD. After placing your order, track with
          your MD### reference plus the same email or mobile —{" "}
          <Link href="/track-order" className="text-gold underline underline-offset-4">
            track order
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
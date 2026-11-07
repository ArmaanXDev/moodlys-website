"use client";

import { useCart } from "@/components/cart/CartProvider";
import { qualifiesForFourBarFreeDelivery } from "@/lib/cart";
import { isValidIndianPin, normalizePinCode } from "@/lib/config/shipping";

export function PinChecker() {
  const { destinationPin, setDestinationPin, totals } = useCart();
  const pin = normalizePinCode(destinationPin);
  const fourBarFree = qualifiesForFourBarFreeDelivery(totals.quantity);

  return (
    <div className="space-y-3 rounded-sm border border-cocoa/10 bg-cream/60 p-4 sm:p-5">
      <p className="text-sm text-ink/70" role="status">
        {fourBarFree
          ? "Free delivery on your 4-bar Diwali order. Enter your delivery PIN so we know where to ship."
          : totals.deliveryLabel}
      </p>
      <label htmlFor="delivery-pin" className="block text-sm text-ink/70">
        Delivery PIN code
      </label>
      <input
        id="delivery-pin"
        inputMode="numeric"
        autoComplete="postal-code"
        value={destinationPin}
        onChange={(event) => setDestinationPin(event.target.value)}
        placeholder="6-digit PIN"
        className="h-12 min-h-11 w-full border border-cocoa/15 bg-white/40 px-4 text-sm text-cocoa outline-none focus:border-gold"
      />
      {pin && !isValidIndianPin(pin) ? (
        <p className="text-sm text-red-800" role="status">
          Enter a valid 6-digit Indian PIN code.
        </p>
      ) : null}
      <p className="text-xs leading-6 text-ink/50">
        Packed from Bahadurgarh, Haryana. Delivery is ₹60 for 1–2 bars and ₹80 for 3 or more bars
        (all India), unless your order qualifies for free 4-bar delivery.
      </p>
    </div>
  );
}

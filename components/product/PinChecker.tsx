"use client";

import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import { quotePinRate } from "@/lib/config/shipping";
import { qualifiesForFourBarFreeDelivery } from "@/lib/cart";

export function PinChecker() {
  const { destinationPin, setDestinationPin, itemCount } = useCart();
  const result = destinationPin ? quotePinRate(destinationPin) : null;
  const fourBarFree = qualifiesForFourBarFreeDelivery(itemCount);

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <label htmlFor="delivery-pin" className="block text-sm text-ink/70">
        Check delivery PIN code
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="delivery-pin"
          inputMode="numeric"
          autoComplete="postal-code"
          value={destinationPin}
          onChange={(event) => setDestinationPin(event.target.value)}
          placeholder="Enter 6-digit PIN"
          className="h-12 min-h-11 flex-1 border border-cocoa/15 bg-white/40 px-4 text-sm text-cocoa outline-none focus:border-gold"
        />
        <Button type="submit" className="min-h-11">
          Check
        </Button>
      </div>
      {fourBarFree ? (
        <p className="text-sm text-cocoa" role="status">
          Your cart qualifies for free delivery on the 4-bar Diwali offer. Enter a PIN so we know
          where to send it.
        </p>
      ) : result ? (
        <p
          className={`text-sm ${result.status === "invalid" ? "text-red-800" : "text-ink/70"}`}
          role="status"
        >
          {result.message}
        </p>
      ) : (
        <p className="text-sm text-ink/50">
          Packed from Bahadurgarh, Haryana. Delivery is quoted from your PIN — never assumed as free
          on 1- or 2-bar orders.
        </p>
      )}
    </form>
  );
}

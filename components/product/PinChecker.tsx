"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { qualifiesForFourBarFreeDelivery } from "@/lib/cart";
import { isValidIndianPin, normalizePinCode } from "@/lib/config/shipping";

export function PinChecker() {
  const { destinationPin, setDestinationPin, totals } = useCart();
  const pin = normalizePinCode(destinationPin);
  const fourBarFree = qualifiesForFourBarFreeDelivery(totals.quantity);
  const [courierNote, setCourierNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isValidIndianPin(pin)) {
      setCourierNote(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/shipping/courier-serviceability?pin=${encodeURIComponent(pin)}`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data: { shadowfax?: boolean; serviceable?: boolean | null; message?: string }) => {
          if (!data.shadowfax || data.serviceable == null) {
            setCourierNote(null);
            return;
          }
          setCourierNote(
            data.serviceable
              ? "Shadowfax can deliver to this PIN."
              : "This PIN may not be serviceable via our courier partner. You can still place an order — we will confirm before dispatch.",
          );
        })
        .catch(() => setCourierNote(null));
    }, 400);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [pin]);

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink/70" role="status">
        {fourBarFree
          ? "Free delivery on your order (4 or more bars). Enter your delivery PIN so we know where to ship."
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
      {courierNote ? (
        <p className="text-xs leading-5 text-cocoa/65" role="status">
          {courierNote}
        </p>
      ) : null}
    </div>
  );
}
"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  checkoutPaymentBrands,
  checkoutPaymentMoreBrands,
  type PaymentBrand,
} from "@/lib/config/payment-brands";

export function PaymentLogos() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <span className="relative flex shrink-0 items-center gap-1.5">
      {checkoutPaymentBrands.map((brand) => (
        <PaymentLogo key={brand.alt} brand={brand} className="h-8 w-auto max-w-[6.75rem]" />
      ))}
      <button
        type="button"
        className="flex h-6 w-6 items-center justify-center rounded border border-cocoa/10 bg-white text-[11px] font-semibold text-ink/55 transition hover:border-cocoa/25"
        aria-expanded={open}
        aria-controls={panelId}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        +
      </button>
      {open ? (
        <span
          id={panelId}
          role="tooltip"
          className="absolute right-0 top-full z-50 mt-1.5 w-[13.25rem] rounded-lg border border-cocoa/15 bg-white p-2 shadow-lg"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <span className="grid grid-cols-4 gap-1.5">
            {checkoutPaymentMoreBrands.map((brand) => (
              <span
                key={`more-${brand.alt}-${brand.src}`}
                className="flex h-8 min-w-0 items-center justify-center overflow-hidden rounded border border-cocoa/10 bg-white p-0.5"
              >
                <Image
                  src={brand.src}
                  alt={brand.alt}
                  width={brand.width}
                  height={brand.height}
                  unoptimized
                  className="max-h-[1.375rem] w-full max-w-full object-contain"
                />
              </span>
            ))}
          </span>
        </span>
      ) : null}
    </span>
  );
}

function PaymentLogo({
  brand,
  className,
}: {
  brand: PaymentBrand;
  className?: string;
}) {
  return (
    <Image
      src={brand.src}
      alt={brand.alt}
      width={brand.width}
      height={brand.height}
      unoptimized
      className={`rounded border border-cocoa/10 bg-white object-contain ${className ?? "h-7 w-auto max-w-[5.5rem]"}`}
    />
  );
}
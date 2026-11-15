"use client";

import { Minus, Plus } from "lucide-react";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
  id,
  variant = "light",
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  id?: string;
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";
  const shell = isDark
    ? "overflow-hidden rounded-lg border border-cream/25"
    : "overflow-hidden rounded-lg border border-cocoa/15";
  const control = isDark
    ? "text-[#f7f0e5] hover:bg-[#f7f0e5]/10 focus-visible:outline-gold"
    : "text-cocoa hover:bg-beige focus-visible:outline-gold";
  const field = isDark
    ? "border-x border-cream/25 text-[#f7f0e5]"
    : "border-x border-cocoa/15 text-cocoa";

  return (
    <div className={`inline-flex items-center ${shell}`}>
      <button
        type="button"
        className={`flex h-11 w-11 items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${control}`}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <input
        id={id}
        className={`h-11 w-12 bg-transparent text-center text-sm focus-visible:outline-none ${field}`}
        value={value}
        inputMode="numeric"
        onChange={(event) => {
          const next = Number(event.target.value.replace(/\D/g, ""));
          if (!next) return;
          onChange(Math.min(max, Math.max(min, next)));
        }}
        aria-label="Quantity"
      />
      <button
        type="button"
        className={`flex h-11 w-11 items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${control}`}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

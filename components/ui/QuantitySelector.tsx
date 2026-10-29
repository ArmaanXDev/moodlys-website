"use client";

import { Minus, Plus } from "lucide-react";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
  id,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  id?: string;
}) {
  return (
    <div className="inline-flex items-center border border-cocoa/15">
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center text-cocoa transition-colors hover:bg-beige focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold"
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <input
        id={id}
        className="h-11 w-12 border-x border-cocoa/15 bg-transparent text-center text-sm text-cocoa focus-visible:outline-none"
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
        className="flex h-11 w-11 items-center justify-center text-cocoa transition-colors hover:bg-beige focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold"
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Product } from "@/lib/config/product";
import { shippingConfig } from "@/lib/config/shipping";

const purchaseFaqs = (product: Product) => [
  {
    q: "What does it taste like?",
    a: `${product.cocoaPercent}% dark chocolate with ${product.flavour} flavour — as described on the pack. We do not position it as a health or energy product.`,
  },
  {
    q: "Are ingredients and allergens on this page accurate?",
    a: "Yes — the sections above match the information printed on the Study Survivor pack. If your bar differs from what you see here, contact us before relying on it.",
  },
  {
    q: "How long does delivery usually take?",
    a: shippingConfig.estimatedDeliveryCopy,
  },
  {
    q: "How do I order?",
    a: "Choose a quantity, add to cart, enter your PIN and delivery address at checkout, then pay online when Razorpay is enabled.",
  },
];

export function ProductPurchaseFaq({ product }: { product: Product }) {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(null);
  const faqs = purchaseFaqs(product);

  return (
    <section className="border-t border-cocoa/10 py-8">
      <h2 className="font-display text-2xl text-cocoa">Common questions</h2>
      <div className="mt-6 divide-y divide-cocoa/10 border-y border-cocoa/10">
        {faqs.map((item, index) => {
          const isOpen = open === index;
          const panelId = `${baseId}-panel-${index}`;
          const buttonId = `${baseId}-button-${index}`;
          return (
            <div key={item.q}>
              <button
                id={buttonId}
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-6 py-4 text-left"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                <span className="font-display text-lg text-cocoa">{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              {isOpen ? (
                <p
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="max-w-2xl pb-5 text-sm leading-7 text-ink/70"
                >
                  {item.a}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

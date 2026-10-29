"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatInrFromPaise } from "@/lib/money";
import { diwaliOffers } from "@/lib/config/offers";
import { Reveal } from "@/components/ui/Reveal";

const faqs = [
  {
    q: "What is MOODLYS?",
    a: "MOODLYS is a premium chocolate brand built around the idea that different moods deserve different chocolate experiences. Each bar is imagined with its own name, personality, and flavour.",
  },
  {
    q: "What is Study Survivor?",
    a: "Study Survivor is our first mood: a 50g bar of 58% dark chocolate with Vietnamese coffee flavour, inspired by late-night study sessions, deadlines, and people who keep showing up.",
  },
  {
    q: "What does 58% cocoa mean?",
    a: "It describes the cocoa percentage of this dark chocolate bar. We do not attach health, energy, or concentration claims to that number.",
  },
  {
    q: "What does the chocolate taste like?",
    a: "Dark chocolate with a distinctive Vietnamese coffee flavour. The pack describes it as bold, smooth, and awake — a coffee-inspired taste, not a health product.",
  },
  {
    q: "What is the net weight?",
    a: "50g.",
  },
  {
    q: "How do the Diwali offers work?",
    a: `Limited-period launch prices: 1 bar ${formatInrFromPaise(diwaliOffers.bundles[0].pricePaise)}, 2 bars ${formatInrFromPaise(diwaliOffers.bundles[1].pricePaise)}, 4 bars ${formatInrFromPaise(diwaliOffers.bundles[2].pricePaise)}, against MRP ${formatInrFromPaise(diwaliOffers.mrpPaisePerBar)} per bar. Other quantities use those bundles without stacking extra discounts (3 bars = 2-bar + 1-bar price).`,
  },
  {
    q: "When is delivery free?",
    a: "Only on the 4-bar Diwali offer (4, 8, 12 bars, and so on) while that rule is enabled. One-bar and two-bar orders always pay the PIN-based delivery estimate. Enter your PIN to see the charge before checkout.",
  },
  {
    q: "How can I place an order?",
    a: "Add Study Survivor to your cart, enter a PIN for delivery, and continue to checkout. You can also send the order summary on WhatsApp once the business number is configured. Online payment is not connected until a payment gateway is added.",
  },
  {
    q: "How can retailers enquire about wholesale pricing?",
    a: "Use the wholesale page. We do not publish invented wholesale rates. Enquiries are delivered only when a form backend is configured.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="container-wide py-16 sm:py-20 lg:py-28">
      <Reveal>
      <p className="eyebrow">Questions</p>
      <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] text-cocoa">Before you order.</h2>
      <div className="mt-10 divide-y divide-cocoa/10 border-y border-cocoa/10">
        {faqs.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.q}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                <span className="font-display text-lg text-cocoa sm:text-xl">{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-gold transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isOpen ? (
                <p className="max-w-2xl pb-6 text-sm leading-7 text-ink/70">{item.a}</p>
              ) : null}
            </div>
          );
        })}
      </div>
      </Reveal>
    </section>
  );
}

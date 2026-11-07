"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatInrFromPaise } from "@/lib/money";
import { diwaliOffers } from "@/lib/config/offers";
import { campaignPeriodLabel } from "@/lib/copy/campaign-dates";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const faqs = [
  {
    q: "What is MOODLYS?",
    a: "MOODLYS is a premium chocolate brand built around moods — not a flavour catalogue. Study Survivor is our flagship bar today; future bars will each carry their own name and moment.",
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
    a: `For ${campaignPeriodLabel()}, launch prices are: 1 bar ${formatInrFromPaise(diwaliOffers.bundles[0].pricePaise)}, 2 bars ${formatInrFromPaise(diwaliOffers.bundles[1].pricePaise)}, 4 bars ${formatInrFromPaise(diwaliOffers.bundles[2].pricePaise)}, against MRP ${formatInrFromPaise(diwaliOffers.mrpPaisePerBar)} per bar. Other quantities follow those bundle rules (for example, 3 bars = 2-bar price + 1-bar price).`,
  },
  {
    q: "When is delivery free?",
    a: "Only on the 4-bar Diwali offer (4, 8, 12 bars, and so on) while that rule is enabled. Otherwise delivery is ₹60 for 1–2 bars and ₹80 for 3 or more bars, anywhere in India.",
  },
  {
    q: "How can I place an order?",
    a: "Add Study Survivor to your cart and continue to checkout. You can pay as a guest — Google sign-in is optional and saves order history for next time. Enter your delivery PIN and address, then pay online when Razorpay is enabled.",
  },
  {
    q: "How do I track a guest order?",
    a: "Save the full order ID from the checkout confirmation. On the Track order page, enter that ID and the mobile number used at checkout. We email a short code to the email on that order. If you lose the ID, contact us — we do not look up orders by phone or email alone.",
  },
  {
    q: "How can retailers enquire about wholesale pricing?",
    a: "Use the wholesale page on this site. We reply after reviewing your enquiry.",
  },
];

export function Faq() {
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="container-wide section-pad">
      <Reveal>
        <SectionHeader eyebrow="Questions" title="Before you order." />
        <div className="mt-12 divide-y divide-cocoa/10 border-y border-cocoa/10">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;
            return (
              <div key={item.q}>
                <button
                  id={buttonId}
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span className="font-display text-lg text-cocoa sm:text-xl">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                {isOpen ? (
                  <p id={panelId} role="region" aria-labelledby={buttonId} className="max-w-2xl pb-6 text-sm leading-7 text-ink/70">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

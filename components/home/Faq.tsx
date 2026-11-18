"use client";

import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { getHomeFaqs } from "@/lib/content/faqs";
import { Reveal } from "@/components/ui/Reveal";

export function Faq() {
  return (
    <section className="container-wide py-16 sm:py-20 lg:py-28">
      <Reveal>
        <p className="eyebrow">Questions</p>
        <h2 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] text-cocoa">Before you order.</h2>
        <div className="mt-10">
          <FaqAccordion items={getHomeFaqs()} defaultOpen={0} />
        </div>
      </Reveal>
    </section>
  );
}
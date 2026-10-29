import type { Metadata } from "next";
import { WholesaleForm } from "@/components/forms/WholesaleForm";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Wholesale",
  description: "Enquire about MOODLYS wholesale, retail, and reseller partnerships.",
};

export default function WholesalePage() {
  return (
    <section className="container-wide grid gap-12 py-16 lg:grid-cols-2 lg:py-24">
      <Reveal>
        <p className="eyebrow">Partners</p>
        <h1 className="mt-3 font-display text-5xl text-cocoa">Wholesale enquiry.</h1>
        <p className="mt-4 max-w-md leading-8 text-ink/70">
          MOODLYS works with retailers and resellers. Tell us about your business and the quantity
          you have in mind. We will only mark an enquiry as sent when a real form backend is
          connected.
        </p>
      </Reveal>
      <Reveal delay={80}>
      <WholesaleForm />
      </Reveal>
    </section>
  );
}

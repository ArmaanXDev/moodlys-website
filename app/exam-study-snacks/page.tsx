import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct } from "@/lib/config/product";
import { PRODUCT_PATH, siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Exam & Study Snacks | No Sugar Dark Chocolate",
  description: `Desk-friendly study snacks from ${siteConfig.name}. Study Survivor is 58% dark chocolate with Vietnamese coffee flavour — for late nights and breaks between tasks, not health claims.`,
};

export default function ExamStudySnacksPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">Study &amp; exams</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.6rem)] leading-tight text-cocoa">
          Exam &amp; Study Snacks — Chocolate for Late Nights
        </h1>
        <p className="mt-6 text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
          Long syllabus days and back-to-back deadlines deserve a pause that feels intentional.
          {featuredProduct.name} is {featuredProduct.description}
        </p>
        <p className="mt-4 text-sm leading-7 text-ink/75">
          It is a 50g no-sugar dark chocolate bar at 58% cocoa with a Vietnamese coffee-inspired
          flavour — marketed for the mood of showing up, not as a focus, energy, or health product.
        </p>
        <h2 className="mt-10 font-display text-2xl text-cocoa">Why students reach for Study Survivor</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-ink/75">
          <li>Single-bar trial from ₹179 — easy to tuck into a bag or desk drawer.</li>          <li>4-bar bundle with free delivery — popular for exam weeks and care packages.</li>
          <li>Premium pack presentation that works as a small reward after a tough session.</li>
        </ul>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={PRODUCT_PATH}>Shop bundles</ButtonLink>
          <ButtonLink href={`/product/${featuredProduct.slug}`} variant="secondary">
            Product details
          </ButtonLink>
        </div>
      </Reveal>
    </article>
  );
}
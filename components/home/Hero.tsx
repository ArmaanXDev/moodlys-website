import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { homeHeroImage, featuredProduct } from "@/lib/config/product";
import { showFestiveUi } from "@/lib/config/offers";
import { siteConfig } from "@/lib/config/site";

export function Hero() {
  const festive = showFestiveUi();

  return (
    <section
      className={`relative overflow-hidden bg-cocoa ${festive ? "diya-glow" : ""}`}
      data-festive-band={festive ? "" : undefined}
    >
      {festive ? <FestiveBandSparkles /> : null}
      <div className="container-wide relative z-10 grid items-center gap-10 py-14 sm:gap-12 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        <Reveal initialShown className="order-1 lg:order-none">
          <p className="text-sm font-medium tracking-[0.12em] text-gold">Welcome to MOODLYS</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-gold/90 sm:text-xs">
            {siteConfig.tagline}
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,7.5vw,4.75rem)] leading-[1.06] text-cream">
            Every Mood Deserves Its Own Chocolate.
          </h1>
          <div className="accent-rule bg-gold/90" aria-hidden />
          <p className="mt-6 max-w-lg text-base leading-8 text-cream/80 sm:text-lg">
            <span className="font-display text-cream">{featuredProduct.name}</span>
            {" — "}
            {featuredProduct.cocoaPercent}% dark chocolate with {featuredProduct.flavour.toLowerCase()} flavour.
          </p>
          <p className="mt-3 max-w-lg text-sm leading-7 text-cream/65">
            Chocolate inspired by moods, made for moments that matter.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/shop" variant="gold" className="w-full sm:w-auto">
              Shop Study Survivor
            </ButtonLink>
            <ButtonLink
              href="/product/study-survivor"
              variant="secondary"
              className="w-full border-cream/30 text-cream hover:border-cream hover:bg-cream hover:text-cocoa sm:w-auto"
            >
              View product
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal
          delay={120}
          initialShown
          className="relative order-2 mx-auto w-full max-w-none lg:order-none lg:max-w-xl"
        >
          <div
            className="image-frame border border-cream/10 bg-panel/40 p-5 sm:p-8"
            data-festive-burst-zone={festive ? "" : undefined}
          >
            <Image
              src={homeHeroImage.src}
              alt={homeHeroImage.alt}
              width={722}
              height={968}
              priority
              sizes="(max-width: 1024px) 88vw, 42vw"
              className={`relative mx-auto w-full object-contain ${festive ? "festive-pack-float" : ""}`}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

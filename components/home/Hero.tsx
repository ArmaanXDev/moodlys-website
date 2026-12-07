import Image from "next/image";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { homeHeroImage } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export function Hero() {
  return (
    <section
      className="diya-glow relative overflow-hidden bg-[var(--color-cocoa)]"
      data-festive-band
    >
      <FestiveBandSparkles />
      <div className="container-wide relative z-10 grid items-center gap-8 py-12 sm:gap-10 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal initialShown className="order-1 lg:order-none">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold sm:text-xs">
            Welcome to {siteConfig.name}
          </p>
          <h1 className="mt-5 font-display text-[clamp(2rem,5.2vw,3.25rem)] leading-[1.12] tracking-[-0.02em] text-cream">
            No-Sugar Dark Chocolate for Every Mood
          </h1>
          <p className="mt-4 font-display text-lg leading-snug text-cream/90 sm:text-xl">
            Every Mood Deserves Its Own Chocolate.
          </p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.28em] text-cream/70 sm:text-xs sm:tracking-[0.32em]">
            {siteConfig.tagline}
          </p>
          <div className="mt-5 max-w-md space-y-2.5 text-sm leading-6 text-cream">
            <p>
              Meet MOODLYS Study Survivor — 58% dark chocolate with a distinctive Vietnamese coffee
              flavour.
            </p>
            <p className="text-cream/92">
              Chocolate inspired by moods, made for moments that matter.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {/*
              On the homepage this anchors down to the FeaturedProduct section,
              where the size selector and Buy Now live. Sending people to the PDP
              duplicated that choice (the old /shop problem). On other pages that
              render this hero it still navigates to the product.
            */}
            <ButtonLink
              href="#featured-product"
              variant="gold"
              className="btn-luxury w-full sm:w-auto"
            >
              Shop now
            </ButtonLink>
            <ButtonLink
              href="/our-story"
              variant="secondary"
              className="w-full border-cream/35 bg-transparent text-cream hover:border-cream hover:bg-cream/10 hover:text-cream sm:w-auto"
            >
              Discover our story
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal
          delay={120}
          initialShown
          className="relative order-2 flex justify-center lg:order-none lg:justify-end"
        >
          <div className="hero-home-pack w-[min(92vw,20rem)] shrink-0 overflow-hidden rounded-2xl border border-cream/15 p-2 sm:w-[21rem] sm:p-2.5 lg:w-[23rem]">
            <Image
              src={homeHeroImage.src}
              alt={homeHeroImage.alt}
              width={722}
              height={968}
              priority
              fetchPriority="high"
              quality={82}
              className="h-auto w-full rounded-xl"
              sizes="(max-width: 640px) 320px, (max-width: 1024px) 336px, 368px"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { FestiveBandSparkles } from "@/components/festive/FestiveBandSparkles";
import { homeHeroImage } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export function Hero() {
  return (
    <section className="diya-glow relative overflow-hidden bg-cocoa" data-festive-band>
      <FestiveBandSparkles />
      <div className="container-wide relative z-10 grid items-center gap-8 py-12 sm:gap-10 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <Reveal initialShown>
          <p className="text-sm font-medium tracking-[0.1em] text-gold/95">Welcome to MOODLYS</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-gold sm:text-xs sm:tracking-[0.24em]">
            {siteConfig.tagline}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,8vw,4.6rem)] leading-[1.08] text-cream">
            Every Mood Deserves Its Own Chocolate.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-cream/75 sm:text-base sm:leading-8">
            Meet MOODLYS Study Survivor — 58% dark chocolate with a distinctive Vietnamese coffee flavour.
          </p>
          <p className="mt-3 max-w-md text-sm text-gold/90">
            Chocolate inspired by moods, made for moments that matter.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/shop" variant="gold" className="w-full sm:w-auto">
              Shop Now
            </ButtonLink>
            <ButtonLink
              href="/our-story"
              variant="secondary"
              className="w-full border-cream/25 text-cream hover:border-cream hover:bg-cream hover:text-cocoa sm:w-auto"
            >
              Discover Our Story
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={120} initialShown className="relative mx-auto w-full max-w-md" data-festive-burst-zone>
          <div className="absolute -inset-4 hidden rounded-sm bg-[#3a2119] lg:block" aria-hidden />
          <Image
            src={homeHeroImage.src}
            alt={homeHeroImage.alt}
            width={722}
            height={968}
            priority
            className="pack-float relative mx-auto w-full object-contain shadow-[0_30px_80px_rgba(0,0,0,0.28)]"
          />
        </Reveal>
      </div>
    </section>
  );
}

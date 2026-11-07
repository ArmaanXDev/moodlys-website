import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { homeFeaturedImage } from "@/lib/config/product";

export function BrandStory() {
  return (
    <section className="border-y border-cocoa/8 bg-beige/40">
      <div className="container-wide grid gap-10 section-pad lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <Reveal>
          <SectionHeader
            eyebrow="Our philosophy"
            title="Chocolate Is More Than a Flavour. It’s a Mood."
          />
        </Reveal>
        <Reveal delay={100}>
          <div className="image-frame mb-8 border border-cocoa/10 bg-cream p-4 lg:hidden">
            <Image
              src={homeFeaturedImage.src}
              alt={homeFeaturedImage.alt}
              width={400}
              height={534}
              className="mx-auto h-auto max-h-64 w-full object-contain"
            />
          </div>
          <p className="max-w-lg text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
            MOODLYS began with a simple thought: chocolate is part of everyday moments, little
            celebrations, and the breaks that make life feel special. Instead of another flavour
            catalogue, we wanted each bar to have a personality — a mood, a feeling, a moment.
            Study Survivor is the first of those moods.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/our-story" variant="secondary">
              Read our story
            </ButtonLink>
            <ButtonLink href="/wholesale" variant="ghost">
              Wholesale enquiries
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

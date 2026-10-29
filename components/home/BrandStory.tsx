import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function BrandStory() {
  return (
    <section className="bg-beige/60">
      <div className="container-wide grid gap-8 py-16 sm:gap-10 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-28">
        <Reveal>
          <p className="eyebrow">Our philosophy</p>
          <h2 className="mt-4 max-w-xl font-display text-[clamp(2rem,5vw,3.2rem)] leading-tight text-cocoa">
            Chocolate Is More Than a Flavour. It’s a Mood.
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <p className="max-w-lg text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
            MOODLYS began with a simple thought: chocolate is part of everyday moments, little
            celebrations, and the breaks that make life feel special. Instead of another flavour
            catalogue, we wanted each bar to have a personality — a mood, a feeling, a moment.
            Study Survivor is the first of those moods.
          </p>
          <div className="mt-8">
            <ButtonLink href="/our-story" variant="secondary">
              Read our story
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

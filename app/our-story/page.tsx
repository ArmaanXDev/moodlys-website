import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { PRODUCT_PATH } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "MOODLYS began with a simple thought: what if chocolate could represent your mood? Meet Study Survivor, our first mood.",
};

export default function OurStoryPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">Our story</p>
        <h1 className="mt-4 font-display text-[clamp(2.2rem,6vw,3.6rem)] leading-tight text-cocoa">
          The idea behind MOODLYS
        </h1>
      </Reveal>
      <Reveal className="mt-8 space-y-6 text-sm leading-7 text-ink/75 sm:text-base sm:leading-8" delay={60}>
        <h2 className="font-display text-2xl text-cocoa sm:text-3xl">
          What if chocolate could represent your mood?
        </h2>
        <p>
          MOODLYS began with a simple thought: chocolate is more than a treat. It is part of our
          everyday moments, our little celebrations, our breaks, and the experiences that make life
          special.
        </p>
        <p>
          We wanted to look at chocolate differently. Instead of creating just another chocolate
          brand with different flavours, we imagined a brand where every chocolate had its own
          personality, inspired by a mood, a feeling, or a moment in life.
        </p>
        <p>That’s how MOODLYS was born.</p>

        <h2 className="pt-4 font-display text-2xl text-cocoa sm:text-3xl">What is MOODLYS?</h2>
        <p>
          MOODLYS is a premium chocolate brand built around the connection between chocolate and
          moods. We believe every mood tells a different story, and every story deserves its own
          chocolate experience.
        </p>
        <p>
          Our vision is to combine distinctive flavours, premium presentation, and mood-inspired
          concepts to create chocolates that feel more personal than an ordinary bar.
        </p>
        <p>
          For us, premium isn’t just about how chocolate looks. It’s about the thought behind the
          product, the experience it creates, and the little details that make it memorable.
        </p>

        <h2 className="pt-4 font-display text-2xl text-cocoa sm:text-3xl">How are we different?</h2>
        <p>
          Most chocolate brands focus primarily on flavours. At MOODLYS, we want to give every
          chocolate an identity of its own. Each product is imagined around a particular mood, with
          its own name, personality, and inspiration.
        </p>
        <p>
          We want customers to choose a chocolate not just because they love its flavour, but
          because they connect with the mood behind it. MOODLYS is our way of making chocolate more
          expressive, more personal, and more connected to everyday life.
        </p>

        <h2 className="pt-4 font-display text-2xl text-cocoa sm:text-3xl">
          Our first mood — Study Survivor
        </h2>
        <p>
          Every story has a beginning, and ours starts with Study Survivor. Inspired by students,
          ambitious minds, late-night study sessions, deadlines, and the determination to keep
          moving forward, Study Survivor represents the mood of focus and perseverance.
        </p>
        <p>
          We wanted our first chocolate to capture those moments when you’re working towards
          something important and could use a little indulgence along the way. That’s why we created
          Study Survivor: a 58% dark chocolate with a distinctive Vietnamese coffee flavour.
        </p>
        <p>
          The combination brings together rich cocoa and a coffee-inspired taste, giving our first
          product its own identity. Study Survivor isn’t just the name of our first chocolate. It
          represents the mindset of people who keep showing up for their goals, even when the
          journey gets challenging.
        </p>
        <p>And that’s where the MOODLYS journey begins.</p>

        <h2 className="pt-4 font-display text-2xl text-cocoa sm:text-3xl">
          More than a chocolate brand. A brand built around moods.
        </h2>
        <p>
          Study Survivor is our first step towards a bigger vision: creating chocolates inspired by
          the different moods and moments that make us who we are.
        </p>
        <p>
          We’re here to explore new flavours, create distinctive experiences, and bring a little
          more personality to the world of chocolate. Because life isn’t lived in just one mood. Why
          should chocolate be any different?
        </p>
        <p className="font-medium text-cocoa">MOODLYS — Your mood. Your moment.</p>
      </Reveal>
      <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row" delay={100}>
          <ButtonLink href={PRODUCT_PATH}>Shop Study Survivor</ButtonLink>
        <ButtonLink href="/product/study-survivor" variant="secondary">
          View bundles
        </ButtonLink>
      </Reveal>
    </article>
  );
}

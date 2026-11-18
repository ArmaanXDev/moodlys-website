import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { journalPosts } from "@/lib/content/journal";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Journal | No Sugar Chocolate & MOODLYS Guides",
  description: `Guides and notes from ${siteConfig.name} on no-sugar dark chocolate, Study Survivor, bundles, and gifting.`,
};

export default function JournalIndexPage() {
  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">Journal</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">
          Guides from MOODLYS
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink/75">
          Short, useful reads about our chocolate, packs, and gifting — a growing content hub for
          shoppers and partners.
        </p>
        <ul className="mt-10 divide-y divide-cocoa/10 border-y border-cocoa/10">
          {journalPosts.map((post) => (
            <li key={post.slug} className="py-6">
              <p className="text-xs uppercase tracking-[0.14em] text-ink/50">{post.publishedAt}</p>
              <Link
                href={`/journal/${post.slug}`}
                className="mt-2 block font-display text-xl text-cocoa hover:text-gold"
              >
                {post.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-ink/70">{post.description}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </article>
  );
}
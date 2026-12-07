import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getJournalPost, journalPosts } from "@/lib/content/journal";
import { PRODUCT_PATH } from "@/lib/config/site";

type Params = { slug: string };

export function generateStaticParams() {
  return journalPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPost(slug);
  if (!post) return { title: "Journal" };
  return {
    title: post.title,
    description: post.description,
  };
}

export default async function JournalPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getJournalPost(slug);
  if (!post) notFound();

  return (
    <article className="container-wide max-w-3xl py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">
          <Link href="/journal" className="text-gold underline-offset-4 hover:underline">
            Journal
          </Link>
        </p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] leading-tight text-cocoa">{post.title}</h1>
        <p className="mt-3 text-xs uppercase tracking-[0.14em] text-ink/50">{post.publishedAt}</p>
        <div className="mt-8 space-y-4 text-sm leading-7 text-ink/75 sm:text-base sm:leading-8">
          {post.body.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={PRODUCT_PATH}>Shop packs</ButtonLink>
          <ButtonLink href="/product/study-survivor" variant="secondary">
            Study Survivor
          </ButtonLink>
        </div>
      </Reveal>
    </article>
  );
}
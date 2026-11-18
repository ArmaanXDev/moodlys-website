import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { diwaliOffers } from "@/lib/config/offers";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";

export const metadata: Metadata = {
  title: "Shop No Sugar Dark Chocolate & Bundles",
  description:
    "Browse MOODLYS Study Survivor packs — single bar, duo, trio, and 4-bar bundles from ₹179. Gifting-friendly no-sugar dark chocolate with free delivery on 4+ bars.",
};

export default function ShopPage() {
  const product = featuredProduct;
  const bundles = diwaliOffers.bundles;

  return (
    <article className="container-wide py-12 sm:py-16 lg:py-24">
      <Reveal>
        <p className="eyebrow">Shop</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">
          No-Sugar Dark Chocolate &amp; Bundles
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/75 sm:text-base">
          {product.name} — {product.shortDescription} Choose a pack size below or build a custom
          order on the product page. Free delivery when you order 4 or more bars.
        </p>
      </Reveal>

      <Reveal className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {bundles.map((bundle) => (
          <Link
            key={bundle.id}
            href={`/product/${product.slug}?bundle=${bundle.id}`}
            className="card-panel flex flex-col justify-between gap-4 p-6 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-cocoa">{bundle.title}</p>
              <p className="mt-2 text-sm text-ink/70">{bundle.subtitle}</p>
            </div>
            <p className="font-display text-2xl text-gold">{formatInrFromPaise(bundle.pricePaise)}</p>
            <span className="text-xs uppercase tracking-[0.14em] text-gold">Select pack →</span>
          </Link>
        ))}
      </Reveal>

      <Reveal className="mt-16 grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="overflow-hidden rounded-2xl border-2 border-gold/45 bg-panel p-4">
          <Image
            src={homeFeaturedImage.src}
            alt={homeFeaturedImage.alt}
            width={722}
            height={968}
            className="w-full object-contain"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div>
          <h2 className="font-display text-2xl text-cocoa">Gifting &amp; bulk</h2>
          <p className="mt-4 text-sm leading-7 text-ink/75">
            The 4-bar Study Survivor Bundle is our most popular gifting and desk-drawer pack. For
            campus events, corporate hampers, or retail, visit{" "}
            <Link href="/wholesale" className="text-gold underline underline-offset-4">
              wholesale enquiries
            </Link>{" "}
            or explore{" "}
            <Link href="/chocolate-gifts" className="text-gold underline underline-offset-4">
              chocolate gifts
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`/product/${product.slug}`}>Full product details</ButtonLink>
            <ButtonLink href="/chocolate-gifts" variant="secondary">
              Gift ideas
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </article>
  );
}
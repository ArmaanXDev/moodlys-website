import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { Price } from "@/components/ui/Price";
import { products } from "@/lib/config/product";
import { diwaliOffers } from "@/lib/config/offers";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop MOODLYS Study Survivor — 58% dark chocolate with Vietnamese coffee flavour. Diwali launch offers.",
};

export default function ShopPage() {
  const oneBar = diwaliOffers.bundles[0];
  return (
    <section className="container-wide py-12 sm:py-16 lg:py-24">
      <p className="eyebrow">Shop</p>
      <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">The collection.</h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ink/70 sm:text-base">
        One bar to begin with. Diwali launch prices apply at cart. More moods can be added from the same product configuration later.
      </p>
      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        {products.map((product) => (
          <article key={product.id} className="bg-white/40">
            <Link href={`/product/${product.slug}`}>
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt}
                width={722}
                height={968}
                className="w-full bg-beige object-contain"
              />
            </Link>
            <div className="p-5 sm:p-6">
              <Link href={`/product/${product.slug}`} className="font-display text-3xl text-cocoa">
                {product.name}
              </Link>
              <p className="mt-2 text-sm text-ink/65">{product.shortDescription}</p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-gold">{diwaliOffers.label}</p>
              <Price className="mt-2" pricePaise={oneBar.pricePaise} mrpPaise={product.mrpPaise} />
              <div className="mt-6">
                <AddToCartActions product={product} showQuantity={false} compact />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

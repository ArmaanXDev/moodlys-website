import Image from "next/image";
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { Price } from "@/components/ui/Price";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";
import Link from "next/link";
import { diwaliOffers, showFestiveUi } from "@/lib/config/offers";

export function FeaturedProduct() {
  const product = featuredProduct;
  const oneBar = diwaliOffers.bundles[0];
  const festive = showFestiveUi();

  return (
    <section className="border-t border-cocoa/8 bg-cream">
      <div className="container-wide grid items-center gap-10 section-pad lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="image-frame group border border-cocoa/10 bg-beige/50 p-5 sm:p-8">
            <Image
              src={homeFeaturedImage.src}
              alt={homeFeaturedImage.alt}
              width={722}
              height={968}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`image-frame-inner mx-auto w-full object-contain ${festive ? "festive-pack-float" : ""}`}
            />
          </div>
        </Reveal>
        <Reveal delay={80}>
          <SectionHeader
            eyebrow="Flagship bar"
            title={product.name}
            description="Our first mood-led bar — crafted to feel intentional, not like another flavour line."
          />
          <p className="mt-4 max-w-md text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">
            {product.shortDescription}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-0 text-sm">
            <div className="border-t border-cocoa/10 py-3">
              <dt className="text-ink/45">Cocoa</dt>
              <dd className="mt-1 text-cocoa">{product.cocoaPercent}% dark chocolate</dd>
            </div>
            <div className="border-t border-cocoa/10 py-3">
              <dt className="text-ink/45">Flavour</dt>
              <dd className="mt-1 text-cocoa">{product.flavour}</dd>
            </div>
            <div className="border-t border-cocoa/10 py-3">
              <dt className="text-ink/45">Net weight</dt>
              <dd className="mt-1 text-cocoa">{product.netWeightGrams}g</dd>
            </div>
            <div className="border-t border-cocoa/10 py-3">
              <dt className="text-ink/45">Availability</dt>
              <dd className="mt-1 text-cocoa">{product.inStock ? "In stock" : "Unavailable"}</dd>
            </div>
          </dl>
          <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-burgundy">{diwaliOffers.label}</p>
          <Price className="mt-2" pricePaise={oneBar.pricePaise} mrpPaise={product.mrpPaise} />
          <p className="mt-2 text-sm text-ink/55">
            Single-bar launch price.{" "}
            <Link
              href="/#diwali-offers"
              className="text-cocoa underline decoration-gold underline-offset-4 hover:text-burgundy"
            >
              See 2- and 4-bar bundles
            </Link>
            .
          </p>
          <div className="mt-8 max-w-md">
            <AddToCartActions product={product} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

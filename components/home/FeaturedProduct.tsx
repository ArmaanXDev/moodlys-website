import Image from "next/image";
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { Price } from "@/components/ui/Price";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";
import { diwaliOffers } from "@/lib/config/offers";
import { formatInrFromPaise } from "@/lib/money";

export function FeaturedProduct() {
  const product = featuredProduct;
  const oneBar = diwaliOffers.bundles[0];
  return (
    <section className="container-wide grid items-center gap-8 py-16 sm:gap-12 sm:py-20 lg:grid-cols-2 lg:py-28">
      <Reveal>
        <div className="bg-beige p-4 sm:p-6" data-festive-burst-zone>
          <Image
            src={homeFeaturedImage.src}
            alt={homeFeaturedImage.alt}
            width={722}
            height={968}
            className="pack-float w-full object-contain"
          />
        </div>
      </Reveal>
      <Reveal delay={80}>
        <p className="eyebrow">Featured bar</p>
        <h2 className="mt-4 font-display text-[clamp(2rem,5vw,3.2rem)] text-cocoa">{product.name}</h2>
        <p className="mt-4 max-w-md text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">{product.description}</p>
        <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
          <div className="border-t border-cocoa/10 pt-3">
            <dt className="text-ink/45">Cocoa</dt>
            <dd className="mt-1 text-cocoa">{product.cocoaPercent}% dark chocolate</dd>
          </div>
          <div className="border-t border-cocoa/10 pt-3">
            <dt className="text-ink/45">Flavour</dt>
            <dd className="mt-1 text-cocoa">{product.flavour}</dd>
          </div>
          <div className="border-t border-cocoa/10 pt-3">
            <dt className="text-ink/45">Net weight</dt>
            <dd className="mt-1 text-cocoa">{product.netWeightGrams}g</dd>
          </div>
          <div className="border-t border-cocoa/10 pt-3">
            <dt className="text-ink/45">Availability</dt>
            <dd className="mt-1 text-cocoa">{product.inStock ? "In stock" : "Unavailable"}</dd>
          </div>
        </dl>
        <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-gold">{diwaliOffers.label}</p>
        <Price className="mt-2" pricePaise={oneBar.pricePaise} mrpPaise={product.mrpPaise} />
        <p className="mt-2 text-sm text-ink/55">
          1 bar Diwali price. 2 bars {formatInrFromPaise(diwaliOffers.bundles[1].pricePaise)}, 4 bars{" "}
          {formatInrFromPaise(diwaliOffers.bundles[2].pricePaise)} with free delivery when the offer is on.
        </p>
        <div className="mt-6 max-w-md">
          <AddToCartActions product={product} />
        </div>
      </Reveal>
    </section>
  );
}

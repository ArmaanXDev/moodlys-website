import Image from "next/image";
import { Suspense } from "react";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";

export function FeaturedProduct() {
  const product = featuredProduct;

  return (
    <section className="border-t border-cocoa/10 bg-cream">
      <div className="container-wide grid items-center gap-8 py-16 sm:gap-12 sm:py-20 lg:grid-cols-2 lg:py-28">
        <Reveal initialShown>
          <div className="overflow-hidden rounded-2xl border-2 border-gold/45 bg-panel p-4 sm:p-6">
            <Image
              src={homeFeaturedImage.src}
              alt={homeFeaturedImage.alt}
              width={722}
              height={968}
              priority
              className="h-auto w-full object-contain"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </Reveal>
        <Reveal delay={80}>
          <p className="eyebrow">Featured bar</p>
          <h2 className="section-title mt-3">{product.name}</h2>
          <p className="script-accent mt-2">Made for late nights</p>
          <p className="mt-4 max-w-md text-sm leading-7 text-cocoa/80 sm:text-base sm:leading-8">
            {product.shortDescription} No Sugar.
          </p>
          <div className="mt-8 max-w-md">
            <Suspense fallback={<p className="text-sm text-cocoa/50">Loading…</p>}>
              <ProductBuyBox product={product} />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
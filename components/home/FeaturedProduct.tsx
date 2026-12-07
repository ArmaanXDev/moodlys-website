"use client";

import Image from "next/image";
import { Suspense, useRef } from "react";
import { AutoplayProductVideo } from "@/components/product/AutoplayProductVideo";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductPurchaseShell } from "@/components/product/ProductPurchaseShell";
import { IngredientsNutritionAccordion } from "@/components/product/IngredientsNutritionAccordion";
import { ProductRatingSnippet } from "@/components/product/ProductRatingSnippet";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";

export function FeaturedProduct() {
  const product = featuredProduct;
  const unlockRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={unlockRef}
      id="featured-product"
      data-featured-product
      className="scroll-mt-24 border-t border-cocoa/10 bg-cream"
    >
      <div className="container-wide grid grid-cols-1 items-start gap-8 py-16 sm:gap-10 sm:py-20 xl:grid-cols-2 xl:gap-12 xl:py-24">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6 xl:mt-10">
          <div className="mx-auto w-full max-w-[16rem] overflow-hidden rounded-2xl border-2 border-gold/45 bg-panel p-3 sm:p-4">
            <Image
              src={homeFeaturedImage.src}
              alt={homeFeaturedImage.alt}
              width={1426}
              height={2000}
              quality={82}
              className="mx-auto h-auto max-h-[22rem] w-full object-contain"
              sizes="(max-width: 640px) 80vw, 640px"
            />
          </div>
          <AutoplayProductVideo
            src={product.video?.src ?? "/products/study-survivor/video.mp4"}
            poster={product.video?.poster ?? product.images[0]?.src}
            className="mx-auto max-w-[16rem] p-3 sm:p-4"
          />
          <IngredientsNutritionAccordion product={product} />
        </div>
        <Reveal delay={80} initialShown>
          <p className="eyebrow">Featured bar</p>
          <h2 className="section-title mt-3">{product.name}</h2>
          <ProductRatingSnippet className="mt-3" />
          <p className="script-accent mt-2">Made for late nights</p>
          <p className="mt-4 max-w-md text-sm leading-7 text-cocoa/80 sm:text-base sm:leading-8">
            {product.shortDescription} No Sugar.
          </p>
          <div className="mt-8 max-w-md">
            <Suspense fallback={<p className="text-sm text-cocoa/50">Loading packs…</p>}>
              <ProductPurchaseShell product={product} unlockRef={unlockRef}>
                <ProductBuyBox product={product} showDetails={false} />
              </ProductPurchaseShell>
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

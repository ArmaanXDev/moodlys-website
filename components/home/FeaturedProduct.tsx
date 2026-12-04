import Image from "next/image";
import { Suspense } from "react";
import { AutoplayProductVideo } from "@/components/product/AutoplayProductVideo";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductPurchaseShell } from "@/components/product/ProductPurchaseShell";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProduct, homeFeaturedImage } from "@/lib/config/product";

export function FeaturedProduct() {
  const product = featuredProduct;

  return (
    <section className="border-t border-cocoa/10 bg-cream">
      <div className="container-wide grid grid-cols-1 items-start gap-8 py-16 sm:gap-10 sm:py-20 xl:grid-cols-2 xl:items-center xl:gap-12 xl:py-24">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 xl:max-w-lg">
          <div className="overflow-hidden rounded-2xl border-2 border-gold/45 bg-panel p-4 sm:p-6">
            <Image
              src={homeFeaturedImage.src}
              alt={homeFeaturedImage.alt}
              width={722}
              height={968}
              priority
              quality={78}
              className="h-auto w-full object-contain"
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 540px"
            />
          </div>
          <AutoplayProductVideo
            src={product.video?.src ?? "/products/study-survivor/video.mp4"}
            poster={product.video?.poster ?? product.images[0]?.src}
          />
        </div>
        <Reveal delay={80} initialShown>
          <p className="eyebrow">Featured bar</p>
          <h2 className="section-title mt-3">{product.name}</h2>
          <p className="script-accent mt-2">Made for late nights</p>
          <p className="mt-4 max-w-md text-sm leading-7 text-cocoa/80 sm:text-base sm:leading-8">
            {product.shortDescription} No Sugar.
          </p>
          <div className="mt-8 max-w-md">
            <Suspense fallback={<p className="text-sm text-cocoa/50">Loading packs…</p>}>
              <ProductPurchaseShell product={product}>
                <ProductBuyBox product={product} />
              </ProductPurchaseShell>
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
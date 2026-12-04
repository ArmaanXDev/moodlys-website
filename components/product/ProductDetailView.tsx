import { Suspense } from "react";
import { PinChecker } from "@/components/product/PinChecker";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductBenefitGrid } from "@/components/product/ProductBenefitGrid";
import { ProductLifestyleStrip } from "@/components/product/ProductLifestyleStrip";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchaseShell } from "@/components/product/ProductPurchaseShell";
import { ProductViewTracker } from "@/components/analytics/ProductViewTracker";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import type { FaqItem } from "@/lib/content/faqs";
import type { Product } from "@/lib/config/product";
import type { ProductVideoSlot } from "@/lib/product-media";
import { formatInrFromPaise } from "@/lib/money";

export function ProductDetailView({
  product,
  titleAs = "h2",
  productFaqs = [],
  videoSlot = null,
}: {
  product: Product;
  titleAs?: "h1" | "h2";
  productFaqs?: FaqItem[];
  videoSlot?: ProductVideoSlot | null;
}) {
  const Title = titleAs;
  return (
    <>
      <ProductViewTracker
        itemId={product.sku}
        itemName={product.name}
        pricePaise={product.pricePaise}
      />
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:items-start xl:gap-12">
        <div className="min-w-0 xl:sticky xl:top-20 xl:self-start">
          <ProductGallery images={product.images} videoSlot={videoSlot} />
        </div>
        <Reveal delay={80} initialShown className="min-w-0">
        <div>
          <p className="eyebrow">{product.collectionLabel}</p>
          <Title className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] tracking-[-0.02em] text-cocoa">
            {product.name}
          </Title>
          <p className="script-accent mt-2">Made for late nights</p>
          <p className="mt-3 text-sm leading-6 text-cocoa/75">
            {product.cocoaPercent}% cocoa · {product.netWeightGrams}g · No added sugar · from{" "}
            {formatInrFromPaise(product.pricePaise)} per bar · Free delivery on 4+ bars
          </p>
          <p className="mt-2 text-xs text-cocoa/60">
            FSSAI licence {product.fssaiLicense} · Marketer: {product.collectionLabel}
          </p>
          <p className="mt-4 max-w-md text-sm font-light leading-7 text-cocoa/80 sm:text-base sm:leading-8">
            {product.description}
          </p>
          <ul className="mt-6 space-y-2 text-sm text-cocoa/85">
            {product.packClaims.map((claim) => (
              <li key={claim} className="flex items-start gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                {claim}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Suspense fallback={<p className="text-sm text-cocoa/50">Loading packs…</p>}>
              <ProductPurchaseShell product={product}>
                <ProductBuyBox product={product} />
              </ProductPurchaseShell>
            </Suspense>
          </div>
          <div className="mt-10">
            <PinChecker />
          </div>
          <ProductBenefitGrid product={product} />
          <ProductLifestyleStrip product={product} />
          <ProductReviews />
          {productFaqs.length > 0 ? (
            <div className="mt-14">
              <h2 className="font-display text-2xl text-cocoa">Common questions</h2>
              <div className="mt-6">
                <FaqAccordion items={productFaqs} defaultOpen={null} />
              </div>
            </div>
          ) : null}
        </div>
        </Reveal>
      </div>
    </>
  );
}
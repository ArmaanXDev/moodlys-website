import { Suspense } from "react";
import { PinChecker } from "@/components/product/PinChecker";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductBenefitGrid } from "@/components/product/ProductBenefitGrid";
import { IngredientsNutritionAccordion } from "@/components/product/IngredientsNutritionAccordion";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchaseShell } from "@/components/product/ProductPurchaseShell";
import { ProductRatingSnippet } from "@/components/product/ProductRatingSnippet";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ProductViewTracker } from "@/components/analytics/ProductViewTracker";
import { FaqAccordion } from "@/components/faq/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import type { FaqItem } from "@/lib/content/faqs";
import type { Product } from "@/lib/config/product";
import { formatInrFromPaise } from "@/lib/money";
import { MRP_PER_BAR_PAISE } from "@/lib/pricing";

export function ProductDetailView({
  product,
  titleAs = "h2",
  productFaqs = [],
}: {
  product: Product;
  titleAs?: "h1" | "h2";
  productFaqs?: FaqItem[];
}) {
  const Title = titleAs;
  const lead = product.benefitLead ?? product.shortDescription;
  return (
    <>
      <ProductViewTracker
        itemId={product.sku}
        itemName={product.name}
        pricePaise={product.pricePaise}
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={product.images} />
          <div className="mt-6">
            <IngredientsNutritionAccordion product={product} />
          </div>
        </div>
        <Reveal delay={80} initialShown className="min-w-0">
        <div>
          <p className="eyebrow">{product.collectionLabel}</p>
          <Title className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] tracking-[-0.02em] text-cocoa">
            {product.name}
          </Title>
          <ProductRatingSnippet className="mt-3" />
          <p className="script-accent mt-2">Made for late nights</p>
          <p className="mt-3 text-sm leading-6 text-cocoa/75">
            {product.cocoaPercent}% cocoa · {product.netWeightGrams}g · No added sugar ·{" "}
            <span className="text-cocoa/45 line-through">
              {formatInrFromPaise(MRP_PER_BAR_PAISE)}
            </span>{" "}
            <span className="font-medium text-cocoa">
              {formatInrFromPaise(product.pricePaise)} per bar
            </span>{" "}
            · Free delivery on 4+ bars
          </p>
          <p className="mt-2 text-xs text-cocoa/60">
            FSSAI licence {product.fssaiLicense} · Marketer: {product.collectionLabel}
          </p>
          <p className="mt-4 max-w-md text-sm font-medium leading-6 text-cocoa/90 sm:text-base sm:leading-7">
            {lead}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-cocoa/85">
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
              Vietnamese coffee + 58% dark couverture — rich, not bland
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
              No added sugar (maltitol) · 50g bar
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
              Gift-ready packs · free delivery on 4 bars
            </li>
          </ul>
          <div className="mt-8">
            <Suspense fallback={<p className="text-sm text-cocoa/50">Loading packs…</p>}>
              <ProductPurchaseShell product={product}>
                <ProductBuyBox product={product} showDetails={false} />
              </ProductPurchaseShell>
            </Suspense>
          </div>
          <div className="mt-10">
            <PinChecker />
          </div>
          <ProductReviews />
          <ProductBenefitGrid product={product} />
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
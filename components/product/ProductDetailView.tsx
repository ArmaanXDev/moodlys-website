import { Suspense } from "react";
import { PinChecker } from "@/components/product/PinChecker";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchaseShell } from "@/components/product/ProductPurchaseShell";
import { Reveal } from "@/components/ui/Reveal";
import type { Product } from "@/lib/config/product";

export function ProductDetailView({
  product,
  titleAs = "h2",
}: {
  product: Product;
  titleAs?: "h1" | "h2";
}) {
  const Title = titleAs;
  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
      <Reveal initialShown>
        <ProductGallery images={product.images} />
      </Reveal>
      <Reveal delay={80} initialShown>
        <div>
          <p className="eyebrow">{product.collectionLabel}</p>
          <Title className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] tracking-[-0.02em] text-cocoa">
            {product.name}
          </Title>
          <p className="script-accent mt-2">Made for late nights</p>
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
        </div>
      </Reveal>
    </div>
  );
}
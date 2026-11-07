import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { PinChecker } from "@/components/product/PinChecker";
import { ProductGallery } from "@/components/product/ProductGallery";
import { VerifiedSection } from "@/components/product/VerifiedSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Price } from "@/components/ui/Price";
import { DiwaliOffers } from "@/components/home/DiwaliOffers";
import { ProductPurchaseFaq } from "@/components/product/ProductPurchaseFaq";
import {
  getProductBySlug,
  products,
} from "@/lib/config/product";
import { shippingConfig } from "@/lib/config/shipping";
import { siteConfig } from "@/lib/config/site";
import { diwaliOffers } from "@/lib/config/offers";

type Params = { slug: string };

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} — ${siteConfig.name}`,
      description: product.shortDescription,
      images: [{ url: product.images[0].src, alt: product.images[0].alt }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const oneBar = diwaliOffers.bundles[0];

  return (
    <>
      <section className="container-wide section-pad pt-10 sm:pt-12">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.shortDescription,
            sku: product.sku,
            brand: { "@type": "Brand", name: siteConfig.name },
            image: product.images.map((image) => `${siteConfig.url}${image.src}`),
            offers: {
              "@type": "Offer",
              priceCurrency: product.currency,
              price: (oneBar.pricePaise / 100).toFixed(2),
              availability: product.inStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              url: `${siteConfig.url}/product/${product.slug}`,
            },
          }}
        />
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <ProductGallery images={product.images} />
          <div>
            <p className="eyebrow">{product.collectionLabel}</p>
            <h1 className="mt-3 font-display text-[clamp(2.2rem,6vw,3.4rem)] text-cocoa">{product.name}</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-ink/70 sm:text-base sm:leading-8">{product.description}</p>
            <p className="mt-4 text-sm text-ink/55">
              {product.cocoaPercent}% dark chocolate · {product.flavour} · {product.netWeightGrams}g
            </p>
            <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-burgundy">{diwaliOffers.label}</p>
            <Price className="mt-2" pricePaise={oneBar.pricePaise} mrpPaise={product.mrpPaise} />
            <p className="mt-2 text-sm text-ink/55">
              2- and 4-bar bundle pricing is listed{" "}
              <a href="#product-bundles" className="text-cocoa underline decoration-gold underline-offset-4">
                below
              </a>
              .
            </p>
            <ul className="mt-4 space-y-1 text-sm text-ink/60">
              {product.packClaims.map((claim) => (
                <li key={claim}>{claim}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink/45">FSSAI licence {product.fssaiLicense}</p>
            <div className="mt-8">
              <AddToCartActions product={product} />
            </div>
            <div className="mt-10">
              <PinChecker />
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-cocoa/10 pt-4">
          <VerifiedSection title="Ingredients" data={product.ingredients} />
          <VerifiedSection title="Allergen information" data={product.allergens} />
          <section className="border-t border-cocoa/10 py-6">
            <h2 className="font-display text-2xl text-cocoa">Nutritional information</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/70">{product.nutrition.text}</p>
            <div className="mt-4 overflow-x-auto rounded-sm border border-cocoa/10 bg-cream/80">
              <table className="min-w-[32rem] w-full text-left text-sm text-cocoa">
                <thead>
                  <tr className="border-b border-cocoa/15">
                    <th className="px-3 py-3 pr-4 font-medium">Nutrient</th>
                    <th className="py-2 pr-4 font-medium">Per 100 g</th>
                    <th className="py-2 pr-4 font-medium">Per serving ({product.nutritionTable.servingSize})</th>
                    <th className="py-2 font-medium">% RDA</th>
                  </tr>
                </thead>
                <tbody>
                  {product.nutritionTable.rows.map((row) => (
                    <tr key={row.nutrient} className="border-b border-cocoa/10">
                      <td className="py-2 pr-4">{row.nutrient}</td>
                      <td className="py-2 pr-4">{row.per100g}</td>
                      <td className="py-2 pr-4">{row.perServing}</td>
                      <td className="py-2">{row.rda}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-ink/50">{product.nutritionTable.note}</p>
          </section>
          <VerifiedSection title="Storage instructions" data={product.storage} />
          <section className="border-t border-cocoa/10 py-6">
            <h2 className="font-display text-2xl text-cocoa">Shipping and returns</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/70">
              Packed from {shippingConfig.origin.city}, {shippingConfig.origin.state}. Delivery is ₹
              {shippingConfig.deliveryOneOrTwoBarsPaise / 100} for 1–2 bars and ₹
              {shippingConfig.deliveryThreeOrMoreBarsPaise / 100} for 3 or more bars (all India). See
              our{" "}
              <a className="underline decoration-gold underline-offset-4" href="/shipping-policy">
                shipping policy
              </a>
              ,{" "}
              <a className="underline decoration-gold underline-offset-4" href="/returns">
                returns policy
              </a>
              , and{" "}
              <a className="underline decoration-gold underline-offset-4" href="/terms">
                terms
              </a>
              .
            </p>
          </section>
          <ProductPurchaseFaq product={product} />
        </div>
      </section>
      <DiwaliOffers variant="product" />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductBySlug, products } from "@/lib/config/product";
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
  const fourBar =
    diwaliOffers.bundles.find((bundle) => bundle.id === "four") ?? diwaliOffers.bundles[2];

  return (
    <section className="container-wide pb-24 py-10 sm:py-12 lg:pb-12 lg:py-20">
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
            price: (fourBar.pricePaise / 100).toFixed(2),
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: `${siteConfig.url}/product/${product.slug}`,
          },
        }}
      />
      <ProductDetailView product={product} titleAs="h1" />
    </section>
  );
}
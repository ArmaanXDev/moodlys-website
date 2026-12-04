import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductBySlug, products } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";
import { buildFaqPageSchema, getProductFaqs } from "@/lib/content/faqs";
import { absoluteUrl } from "@/lib/seo/social";
import { shippingConfig } from "@/lib/config/shipping";
import { productReviews, reviewSummary } from "@/lib/content/reviews";
import { resolveProductVideo } from "@/lib/product-media";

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
  const seoTitle = `${product.name} | No Sugar Dark Chocolate`;
  return {
    title: seoTitle,
    description: `${product.shortDescription} 50g bar from ₹${product.pricePaise / 100}. Shop bundles with free delivery on 4+ bars.`,
    openGraph: {
      title: seoTitle,
      description: product.shortDescription,
      images: [{ url: product.images[0].src, alt: product.images[0].alt }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const productFaqs = getProductFaqs();
  const productUrl = absoluteUrl(`/product/${product.slug}`);
  const reviewsMeta = reviewSummary(productReviews);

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
          image: product.images.map((image) => absoluteUrl(image.src)),
          offers: {
            "@type": "Offer",
            priceCurrency: product.currency,
            price: (product.pricePaise / 100).toFixed(2),
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            url: productUrl,
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
              deliveryTime: {
                "@type": "ShippingDeliveryTime",
                description: shippingConfig.estimatedDeliveryCopy,
              },
            },
            description: `Free delivery on orders of 4 or more bars (₹716+). Zone shipping below 4 bars.`,
          },
          ...(reviewsMeta.count > 0
            ? {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: reviewsMeta.average,
                  reviewCount: reviewsMeta.count,
                },
                review: productReviews.map((review) => ({
                  "@type": "Review",
                  author: { "@type": "Person", name: review.name },
                  reviewRating: {
                    "@type": "Rating",
                    ratingValue: review.rating,
                    bestRating: 5,
                  },
                  reviewBody: review.body,
                })),
              }
            : {}),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
            { "@type": "ListItem", position: 2, name: "Shop", item: absoluteUrl("/shop") },
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: productUrl,
            },
          ],
        }}
      />
      <JsonLd data={buildFaqPageSchema(productFaqs)} />
      <ProductDetailView
        product={product}
        titleAs="h1"
        productFaqs={productFaqs}
        videoSlot={resolveProductVideo(product)}
      />
    </section>
  );
}
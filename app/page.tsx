import type { Metadata } from "next";
import { BrandStory } from "@/components/home/BrandStory";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFaqPageSchema, getHomeFaqs } from "@/lib/content/faqs";
import { siteConfig } from "@/lib/config/site";
import { Faq } from "@/components/home/Faq";
import { FeaturedProduct } from "@/components/home/FeaturedProduct";
import { Hero } from "@/components/home/Hero";
import { Highlights } from "@/components/home/Highlights";
import { Instagram } from "@/components/home/Instagram";
import { ProductReviews } from "@/components/product/ProductReviews";

export const metadata: Metadata = {
  title: siteConfig.seoTitle,
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.seoTitle,
    description: siteConfig.description,
  },
};

export default function HomePage() {
  return (
    <div className="pb-28 sm:pb-32">
      <JsonLd data={buildFaqPageSchema(getHomeFaqs())} />
      <Hero />
      <FeaturedProduct />
      <section className="border-t border-cocoa/10 bg-cream">
        <div className="container-wide py-12 sm:py-16 lg:py-20">
          <ProductReviews bordered={false} />
        </div>
      </section>
      <BrandStory />
      <Highlights />
      <Faq />
      <Instagram />
    </div>
  );
}

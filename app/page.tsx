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
    <>
      <JsonLd data={buildFaqPageSchema(getHomeFaqs())} />
      <Hero />
      <FeaturedProduct />
      <BrandStory />
      <Highlights />
      <Faq />
      <Instagram />
    </>
  );
}
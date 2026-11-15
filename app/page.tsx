import { BrandStory } from "@/components/home/BrandStory";
import { Faq } from "@/components/home/Faq";
import { FeaturedProduct } from "@/components/home/FeaturedProduct";
import { Hero } from "@/components/home/Hero";
import { Highlights } from "@/components/home/Highlights";
import { Instagram } from "@/components/home/Instagram";
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProduct />
      <BrandStory />
      <Highlights />
      <Faq />
      <Instagram />
    </>
  );
}
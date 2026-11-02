import { BrandStory } from "@/components/home/BrandStory";
import { DiwaliOffers } from "@/components/home/DiwaliOffers";
import { Faq } from "@/components/home/Faq";
import { FeaturedProduct } from "@/components/home/FeaturedProduct";
import { Hero } from "@/components/home/Hero";
import { Highlights } from "@/components/home/Highlights";
import { Instagram } from "@/components/home/Instagram";
import { Showcase } from "@/components/home/Showcase";
import { HomeFestiveCanvas } from "@/components/festive/HomeFestiveCanvas";

export default function HomePage() {
  return (
    <>
      <HomeFestiveCanvas />
      <Hero />
      <FeaturedProduct />
      <DiwaliOffers />
      <BrandStory />
      <Highlights />
      <Showcase />
      <Faq />
      <Instagram />
    </>
  );
}

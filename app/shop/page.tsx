import type { Metadata } from "next";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { products } from "@/lib/config/product";
import { diwaliOffers } from "@/lib/config/offers";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop Study Survivor — MOODLYS flagship 58% dark chocolate with Vietnamese coffee flavour. Launch pricing at checkout.",
};

export default function ShopPage() {
  const oneBar = diwaliOffers.bundles[0];
  return (
    <section className="container-wide section-pad">
      <SectionHeader
        eyebrow="Shop"
        title="Study Survivor"
        description="Our flagship bar is available to order now. Each MOODLYS bar is built around a mood — this one is for focus, late nights, and steady perseverance."
      />
      <div className="mx-auto mt-12 max-w-md">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} offerPricePaise={oneBar.pricePaise} />
        ))}
      </div>
    </section>
  );
}

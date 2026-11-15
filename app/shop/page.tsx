import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { featuredProduct } from "@/lib/config/product";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop MOODLYS Study Survivor — 58% dark chocolate with Vietnamese coffee flavour. No Sugar.",
};

/** One product for now — full PDP is the canonical shop experience (no duplicate layout). */
export default function ShopPage() {
  redirect(`/product/${featuredProduct.slug}`);
}
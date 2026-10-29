import type { MetadataRoute } from "next";
import { products } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/shop",
    "/our-story",
    "/contact",
    "/wholesale",
    "/shipping-policy",
    "/returns",
    "/privacy",
    "/terms",
    ...products.map((product) => `/product/${product.slug}`),
  ];

  return paths.map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

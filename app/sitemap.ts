import type { MetadataRoute } from "next";
import { journalPosts } from "@/lib/content/journal";
import { products } from "@/lib/config/product";
import { siteConfig, PRODUCT_PATH } from "@/lib/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    PRODUCT_PATH,
    "/our-story",
    "/exam-study-snacks",
    "/chocolate-gifts",
    "/journal",
    ...journalPosts.map((post) => `/journal/${post.slug}`),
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

import { featuredProduct } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export const defaultOpenGraphImage = {
  url: featuredProduct.images[0].src,
  width: 1200,
  height: 1600,
  alt: featuredProduct.images[0].alt,
};

export function absoluteUrl(path: string) {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
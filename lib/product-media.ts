import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Product } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export type ProductVideoSlot =
  | { mode: "mp4"; src: string; poster?: string }
  | { mode: "instagram"; poster?: string; instagramUrl: string; label?: string };

/** Server-only: resolve whether a local mp4 exists or show Instagram fallback. */
export function resolveProductVideo(product: Product): ProductVideoSlot | null {
  const config = product.video;
  const poster = config?.poster ?? product.images[0]?.src;

  if (config?.src) {
    const relative = config.src.replace(/^\//, "");
    const absolute = join(process.cwd(), "public", relative);
    if (existsSync(absolute)) {
      return { mode: "mp4", src: config.src, poster };
    }
  }

  return {
    mode: "instagram",
    poster,
    instagramUrl: siteConfig.instagramUrl,
    label: "Short product clips on Instagram",
  };
}
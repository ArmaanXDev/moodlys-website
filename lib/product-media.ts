import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Product } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";

export type ProductVideoSlot =
  | { mode: "mp4"; src: string; poster?: string }
  | { mode: "embed"; permalink: string; embedSrc: string; poster?: string }
  | { mode: "instagram"; poster?: string; instagramUrl: string; label?: string };

export function instagramEmbedSrc(permalink: string): string | null {
  const match = permalink.trim().match(/instagram\.com\/(?:[^/]+\/)?(reel|p|tv)\/([^/?#]+)/i);
  if (!match) return null;
  const kind = match[1].toLowerCase();
  const code = match[2];
  return `https://www.instagram.com/${kind}/${code}/embed`;
}

/** Server-only: local mp4, else Instagram Reel embed, else profile link. */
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

  const reel = config?.instagramReel?.trim();
  if (reel) {
    const embedSrc = instagramEmbedSrc(reel);
    if (embedSrc) {
      return { mode: "embed", permalink: reel, embedSrc, poster };
    }
  }

  return {
    mode: "instagram",
    poster,
    instagramUrl: siteConfig.instagramUrl,
    label: "Short product clips on Instagram",
  };
}

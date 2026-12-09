import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  /** Avoid chunk/HMR issues when previewing dev via ngrok */
  allowedDevOrigins: ["winter-quality-dad.ngrok-free.dev", "*.ngrok-free.dev"],
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/favicon.svg",
        permanent: false,
      },
      {
        /**
         * Single-product store: there is nothing for a listing page to list.
         * `/shop` cards only duplicated the pack selector already on the product
         * page, so shoppers picked a pack twice. Forward straight to the PDP.
         * Permanent so search engines and bookmarks settle on the real URL.
         */
        source: "/shop",
        destination: "/product/study-survivor",
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    /**
     * Deliberately short lists.
     *
     * Next emits one srcset entry per configured width for every <img>. With 7
     * deviceSizes + 9 imageSizes, each image carried 15 URLs, and the homepage's
     * eleven image slots produced ~150 of them — 192 kB of raw HTML for a mobile
     * browser to parse before it can lay out the page.
     *
     * The widest slot on this site is ~640 CSS px, so 1200 covers a 2x screen and
     * the extra breakpoints only cost bytes. Trimmed to the widths actually used.
     */
    deviceSizes: [360, 640, 828, 1200],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;

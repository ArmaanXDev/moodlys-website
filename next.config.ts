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
     * Trimmed to the sizes this site actually renders. 1920 was never needed —
     * the widest image slot is ~640 CSS px — yet it widened every srcset.
     */
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 200, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;

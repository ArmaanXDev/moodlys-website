import Image from "next/image";
import { siteConfig } from "@/lib/config/site";
import type { Product } from "@/lib/config/product";

export function ProductLifestyleStrip({ product }: { product: Product }) {
  const frames = [
    {
      src: product.images[0]?.src,
      alt: "50g Study Survivor pack — actual product size",
      label: "50g pack size",
    },
    {
      src: product.images[1]?.src ?? product.images[0]?.src,
      alt: "Study Survivor pack at an angle — gift-ready presentation",
      label: "Gift-ready",
    },
    {
      src: product.images.find((image) => image.src.includes("nutrition"))?.src ?? product.images.at(-1)?.src,
      alt: "Ingredients and nutrition on the Study Survivor pack",
      label: "On-pack facts",
    },
  ].filter((frame) => Boolean(frame.src));

  return (
    <section className="mt-14" aria-labelledby="lifestyle-heading">
      <h2 id="lifestyle-heading" className="font-display text-2xl text-cocoa">
        Size, gifting, and the real pack
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-7 text-cocoa/75">
        These are photographs of the bar you receive — 50g, gift-ready, with ingredients on pack.
        Watch the Reel above, then these pack photos for size and gifting. More clips on Instagram.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {frames.map((frame) => (
          <figure
            key={frame.label}
            className="overflow-hidden rounded-2xl border-2 border-gold/40 bg-cream"
          >
            <div className="relative aspect-[3/4]">
              <Image
                src={frame.src!}
                alt={frame.alt}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                quality={72}
                className="object-contain p-3"
              />
            </div>
            <figcaption className="border-t border-cocoa/10 px-3 py-2 text-xs uppercase tracking-wider text-cocoa/70">
              {frame.label}
            </figcaption>
          </figure>
        ))}
      </div>
      <a
        href={siteConfig.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-block text-sm text-gold underline underline-offset-4"
      >
        Watch product clips on Instagram
      </a>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { AddToCartActions } from "@/components/product/AddToCartActions";
import { Price } from "@/components/ui/Price";
import type { Product } from "@/lib/config/product";
import { diwaliOffers } from "@/lib/config/offers";

export function ProductCard({
  product,
  offerPricePaise,
}: {
  product: Product;
  offerPricePaise: number;
}) {
  return (
    <article className="offer-card group flex h-full flex-col border border-cocoa/10 bg-cream">
      <Link href={`/product/${product.slug}`} className="image-frame block">
        <div className="image-frame-inner bg-beige/60 p-4 sm:p-6">
          <Image
            src={product.images[0].src}
            alt={product.images[0].alt}
            width={722}
            height={968}
            sizes="(max-width: 640px) 100vw, 50vw"
            className="mx-auto h-auto max-h-[22rem] w-full object-contain"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-burgundy">
          Flagship · {diwaliOffers.label}
        </p>
        <Link href={`/product/${product.slug}`} className="mt-2 font-display text-2xl text-cocoa sm:text-3xl">
          {product.name}
        </Link>
        <p className="mt-2 text-sm leading-7 text-ink/65">{product.shortDescription}</p>
        <p className="mt-1 text-xs text-ink/50">
          {product.cocoaPercent}% dark · {product.flavour} · {product.netWeightGrams}g
        </p>
        <Price className="mt-4" pricePaise={offerPricePaise} mrpPaise={product.mrpPaise} />
        <div className="mt-auto pt-6">
          <AddToCartActions product={product} showQuantity={false} compact />
        </div>
      </div>
    </article>
  );
}

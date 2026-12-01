"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/config/product";
import { checkoutThumbSizes } from "@/lib/images";

const FALLBACK = "/products/study-survivor/pack.svg";

export function CheckoutProductImage({
  image,
  className,
}: {
  image: ProductImage;
  className?: string;
}) {
  const [src, setSrc] = useState(image.src);

  return (
    <Image
      src={src}
      alt={image.alt}
      width={64}
      height={80}
      sizes={checkoutThumbSizes}
      quality={70}
      loading="lazy"
      unoptimized={src.endsWith(".svg")}
      onError={() => setSrc(FALLBACK)}
      className={className ?? "h-16 w-14 object-contain"}
    />
  );
}
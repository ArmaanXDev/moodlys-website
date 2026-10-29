"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/config/product";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div>
      <div className="bg-beige">
        <Image
          src={current.src}
          alt={current.alt}
          width={722}
          height={968}
          priority
          className="pack-float mx-auto h-auto w-full max-h-[70vh] object-contain"
        />
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setActive(index)}
            className={`min-h-11 border p-1 transition-colors ${
              index === active ? "border-gold" : "border-transparent hover:border-cocoa/20"
            }`}
            aria-label={`Show image ${index + 1}`}
            aria-pressed={index === active}
          >
            <Image src={image.src} alt="" width={200} height={200} className="h-16 w-full bg-beige object-contain sm:h-20" />
          </button>
        ))}
      </div>
    </div>
  );
}

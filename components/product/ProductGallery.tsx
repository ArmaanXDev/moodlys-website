"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import type { ProductImage } from "@/lib/config/product";
import {
  productGalleryMainSizes,
  productGalleryThumbSizes,
} from "@/lib/images";

const IMAGE_FALLBACK = "/products/study-survivor/pack.svg";

function GalleryImage({
  src,
  alt,
  width,
  height,
  quality,
  sizes,
  priority,
  loading,
  fetchPriority,
  className,
  fill = false,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
  fill?: boolean;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <Image
      src={currentSrc}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      quality={quality}
      sizes={sizes}
      priority={priority}
      loading={loading}
      fetchPriority={fetchPriority}
      unoptimized={currentSrc.endsWith(".svg") || currentSrc.includes("nutrition")}
      onError={() => setCurrentSrc(IMAGE_FALLBACK)}
      className={className}
    />
  );
}

export function ProductGallery({
  images,
}: {
  images: ProductImage[];
}) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const current = images[active] ?? images[0];

  const previewImageClass =
    "object-contain object-center";

  const lightboxImageClass = "max-h-[85vh] max-w-[min(96vw,960px)] select-none object-contain";

  const resetZoom = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    resetZoom();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowLeft") setActive((i) => Math.max(0, i - 1));
      if (event.key === "ArrowRight") setActive((i) => Math.min(images.length - 1, i + 1));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, images.length, resetZoom]);

  const onWheel = (event: React.WheelEvent) => {
    event.preventDefault();
    setScale((s) => Math.min(3, Math.max(1, s + (event.deltaY < 0 ? 0.15 : -0.15))));
  };

  return (
    <div className="w-full max-w-[21rem]">
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="relative block h-[min(26rem,calc(100dvh-13.5rem))] w-full overflow-hidden rounded-t-xl border border-b-0 border-gold/30 bg-cream"
        aria-label="Open product image gallery"
      >
        <GalleryImage
          src={current.src}
          alt={current.alt}
          fill
          quality={88}
          sizes={productGalleryMainSizes}
          priority={active === 0}
          fetchPriority={active === 0 ? "high" : "auto"}
          className={previewImageClass}
        />
      </button>
      <div className="flex gap-1.5 overflow-x-auto rounded-b-xl border border-gold/30 bg-cream p-1.5">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setActive(index)}
            className={`relative h-14 min-h-14 w-12 min-w-12 flex-1 overflow-hidden rounded border ${
              index === active ? "border-gold" : "border-gold/25 hover:border-gold/55"
            }`}
            aria-label={`Show image ${index + 1}`}
            aria-pressed={index === active}
          >
            <GalleryImage
              src={image.src}
              alt=""
              fill
              quality={68}
              sizes={productGalleryThumbSizes}
              loading="eager"
              className="object-cover object-center"
            />
          </button>
        ))}
      </div>

      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-cocoa/95"
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 text-cream">
            <p className="text-sm">
              Image {active + 1} of {images.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-sm hover:bg-cream/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setScale((s) => Math.max(1, s - 0.25));
                }}
                aria-label="Zoom out"
              >
                <ZoomOut size={20} />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-sm hover:bg-cream/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setScale((s) => Math.min(3, s + 0.25));
                }}
                aria-label="Zoom in"
              >
                <ZoomIn size={20} />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-sm hover:bg-cream/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(false);
                }}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>
          </div>
          <div
            className="relative flex flex-1 cursor-grab items-center justify-center overflow-hidden px-3 active:cursor-grabbing sm:px-6"
            onClick={(e) => e.stopPropagation()}
            onWheel={onWheel}
            onPointerDown={(e) => {
              if (scale <= 1) return;
              dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              setPan({
                x: dragRef.current.px + (e.clientX - dragRef.current.x),
                y: dragRef.current.py + (e.clientY - dragRef.current.y),
              });
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.alt}
              className={lightboxImageClass}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
                transition: dragRef.current ? "none" : "transform 0.15s ease-out",
              }}
              draggable={false}
              onError={(e) => {
                (e.target as HTMLImageElement).src = IMAGE_FALLBACK;
              }}
            />
          </div>
          <div className="flex justify-center gap-2 px-4 pb-6 pt-2">
            <button
              type="button"
              disabled={active === 0}
              className="min-h-11 border border-cream/30 px-4 text-xs uppercase tracking-wider text-cream disabled:opacity-40"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) => i - 1);
                resetZoom();
              }}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={active >= images.length - 1}
              className="min-h-11 border border-cream/30 px-4 text-xs uppercase tracking-wider text-cream disabled:opacity-40"
              onClick={(e) => {
                e.stopPropagation();
                setActive((i) => i + 1);
                resetZoom();
              }}
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
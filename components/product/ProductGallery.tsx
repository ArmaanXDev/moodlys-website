"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import type { ProductImage } from "@/lib/config/product";
import { siteConfig } from "@/lib/config/site";
import type { ProductVideoSlot } from "@/lib/product-media";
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
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  quality?: number;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <Image
      src={currentSrc}
      alt={alt}
      width={width}
      height={height}
      quality={quality}
      sizes={sizes}
      priority={priority}
      loading={loading}
      fetchPriority={fetchPriority}
      unoptimized={currentSrc.endsWith(".svg")}
      onError={() => setCurrentSrc(IMAGE_FALLBACK)}
      className={className}
    />
  );
}

function ProductVideoPanel({
  slot,
  onMp4Error,
}: {
  slot: ProductVideoSlot;
  onMp4Error: () => void;
}) {
  if (slot.mode === "mp4") {
    return (
      <div className="mb-3 overflow-hidden rounded-2xl border-2 border-gold/45 bg-cocoa">
        <video
          className="aspect-video w-full object-cover"
          controls
          playsInline
          preload="metadata"
          poster={slot.poster}
          onError={onMp4Error}
        >
          <source src={slot.src} type="video/mp4" />
        </video>
      </div>
    );
  }

  if (slot.mode === "embed") {
    return (
      <div className="mb-3 overflow-hidden rounded-2xl border-2 border-gold/45 bg-cocoa">
        <iframe
          title="MOODLYS product Reel on Instagram"
          src={`${slot.embedSrc}/?cr=1&v=14`}
          className="mx-auto block h-[min(28rem,70vh)] w-full max-w-sm bg-cocoa"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <p className="border-t border-gold/20 px-3 py-2 text-center text-xs text-cream/75">
          <a
            href={slot.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold underline underline-offset-4"
          >
            Open this Reel on Instagram
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="mb-3 overflow-hidden rounded-2xl border-2 border-gold/45 bg-cocoa">
      <div className="relative aspect-[16/10] max-h-52 w-full sm:max-h-60">
        {slot.poster ? (
          <Image
            src={slot.poster}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 540px"
            unoptimized={slot.poster.endsWith(".svg")}
            className="object-cover opacity-90"
          />
        ) : null}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-cocoa/55 px-6 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-cream/85">{slot.label ?? "Product video"}</p>
          <a
            href={slot.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-gold bg-cream/95 px-4 py-2 text-sm font-medium text-cocoa hover:bg-cream"
          >
            Watch on Instagram
          </a>
          <p className="max-w-xs text-xs text-cream/70">
            Reels, size shots, and gifting ideas on Instagram until the on-page clip is added.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ProductGallery({
  images,
  videoSlot,
}: {
  images: ProductImage[];
  videoSlot?: ProductVideoSlot | null;
}) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [videoFailed, setVideoFailed] = useState(false);
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const current = images[active] ?? images[0];
  const videoPanel: ProductVideoSlot | null = (() => {
    if (!videoSlot) return null;
    if (videoSlot.mode === "mp4" && videoFailed) {
      return {
        mode: "instagram",
        poster: videoSlot.poster,
        instagramUrl: siteConfig.instagramUrl,
        label: "Short product clips on Instagram",
      };
    }
    return videoSlot;
  })();

  const previewImageClass =
    "mx-auto h-auto max-h-[min(72vh,720px)] w-full object-contain object-center transition-opacity group-hover:opacity-95";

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
    <div className="w-full">
      {videoPanel ? (
        <ProductVideoPanel slot={videoPanel} onMp4Error={() => setVideoFailed(true)} />
      ) : null}

      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="group relative flex w-full min-h-[min(52vw,22rem)] items-center justify-center overflow-hidden rounded-2xl border-2 border-gold/45 bg-cream p-3 sm:min-h-[min(42vw,26rem)] sm:p-4"
        aria-label="Open product image gallery"
      >
        <GalleryImage
          src={current.src}
          alt={current.alt}
          width={722}
          height={968}
          quality={82}
          sizes={productGalleryMainSizes}
          priority
          fetchPriority="high"
          className={previewImageClass}
        />
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1 text-[10px] uppercase tracking-wider text-cocoa opacity-0 drop-shadow-[0_1px_2px_rgba(247,240,229,0.95)] transition-opacity group-hover:opacity-100 sm:opacity-100">
          <ZoomIn size={14} strokeWidth={2.25} /> Tap to zoom
        </span>
      </button>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setActive(index)}
            className={`min-h-11 overflow-hidden rounded-xl border-2 p-1.5 transition-colors ${
              index === active ? "border-gold" : "border-gold/25 hover:border-gold/55"
            }`}
            aria-label={`Show image ${index + 1}`}
            aria-pressed={index === active}
          >
            <GalleryImage
              src={image.src}
              alt=""
              width={200}
              height={267}
              quality={68}
              sizes={productGalleryThumbSizes}
              loading="lazy"
              className="aspect-[3/4] h-auto w-full bg-cream object-contain object-center p-0.5"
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
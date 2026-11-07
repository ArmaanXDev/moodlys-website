"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import type { ProductImage } from "@/lib/config/product";

function galleryCompanion(images: ProductImage[], activeIndex: number): ProductImage | null {
  const current = images[activeIndex];
  if (!current) return null;
  if (current.src.includes("nutrition")) {
    return images.find((image) => image.src.includes("/back.jpg")) ?? images[2] ?? null;
  }
  if (current.src.includes("/back.jpg") && !current.src.includes("angle")) {
    return images.find((image) => image.src.includes("nutrition")) ?? null;
  }
  return null;
}

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const current = images[active] ?? images[0];
  const companion = galleryCompanion(images, active);
  const dualPreview = companion !== null;

  const previewImageClass = dualPreview
    ? "h-auto max-h-[min(78vh,820px)] w-full flex-1 object-contain object-center transition-opacity group-hover:opacity-95"
    : "mx-auto h-auto max-h-[min(85vh,920px)] w-full object-contain object-center transition-opacity group-hover:opacity-95";

  const lightboxImageClass = companion
    ? "h-[min(85vh,900px)] w-full flex-1 select-none object-contain"
    : "max-h-[85vh] max-w-[min(96vw,960px)] select-none object-contain";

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
    const openerEl = openerRef.current;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      openerEl?.focus();
    };
  }, [lightboxOpen, images.length, resetZoom]);

  const onWheel = (event: React.WheelEvent) => {
    event.preventDefault();
    setScale((s) => Math.min(3, Math.max(1, s + (event.deltaY < 0 ? 0.15 : -0.15))));
  };

  return (
    <div className="w-full">
      <button
        ref={openerRef}
        type="button"
        onClick={() => setLightboxOpen(true)}
        className={`group image-frame relative w-full border border-cocoa/10 bg-cream transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(36,20,15,0.12)] ${
          dualPreview
            ? "grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:gap-3 lg:min-h-[32rem]"
            : "p-4 py-6 sm:py-8 lg:min-h-[28rem]"
        }`}
        aria-label="Open product image gallery"
      >
        <Image
          src={current.src}
          alt={current.alt}
          width={722}
          height={968}
          quality={92}
          sizes={dualPreview ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 1024px) 100vw, 50vw"}
          priority
          className={previewImageClass}
        />
        {companion ? (
          <Image
            src={companion.src}
            alt={companion.alt}
            width={722}
            height={968}
            quality={92}
            sizes="(max-width: 640px) 100vw, 50vw"
            className={previewImageClass}
          />
        ) : null}
        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1 text-[10px] uppercase tracking-wider text-cocoa opacity-0 drop-shadow-[0_1px_2px_rgba(247,240,229,0.95)] transition-opacity group-hover:opacity-100 sm:opacity-100">
          <ZoomIn size={14} strokeWidth={2.25} /> Tap to zoom
        </span>
      </button>

      <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setActive(index)}
            className={`min-h-11 border p-1.5 transition-colors duration-premium ${
              index === active ? "border-gold bg-cream/80" : "border-transparent hover:border-cocoa/25"
            }`}
            aria-label={`Show image ${index + 1}`}
            aria-pressed={index === active}
          >
            <Image
              src={image.src}
              alt=""
              width={200}
              height={267}
              quality={85}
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
                ref={closeRef}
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
            className="relative flex flex-1 cursor-grab flex-col items-stretch justify-center gap-3 overflow-hidden px-3 active:cursor-grabbing sm:flex-row sm:gap-4 sm:px-6"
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
            />
            {companion ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={companion.src}
                alt={companion.alt}
                className={lightboxImageClass}
                draggable={false}
              />
            ) : null}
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

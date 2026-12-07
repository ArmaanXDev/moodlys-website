"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Autoplaying product video.
 *
 * Two things keep this off the critical path:
 *  - the <video> element is not created until it is near the viewport, so the
 *    media file never competes with the hero for bandwidth;
 *  - the poster is a responsive next/image (lazy by default) instead of a raw
 *    full-size JPEG.
 * `preload="none"` plus metadata-only loading means nothing is fetched until play().
 */
export function AutoplayProductVideo({
  src,
  poster,
  onError,
  className,
}: {
  src: string;
  poster?: string;
  onError?: () => void;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;

    // Respect data-saver / slow connections: show the poster and let the
    // shopper opt in with the Unmute-style button rather than pulling megabytes.
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    if (connection?.saveData) return;
    if (connection?.effectiveType && /(^|-)2g$/.test(connection.effectiveType)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldLoad) return;
    const node = videoRef.current;
    if (!node) return;
    node.muted = true;
    const play = node.play();
    if (play) play.catch(() => undefined);
  }, [shouldLoad, src]);

  return (
    <div
      ref={wrapRef}
      className={`relative mx-auto w-full overflow-hidden rounded-2xl border-2 border-gold/45 bg-cocoa ${className ?? ""}`}
    >
      {shouldLoad ? (
        <video
          ref={videoRef}
          className="mx-auto block h-auto max-h-[22rem] w-full object-contain"
          autoPlay
          muted={muted}
          loop
          playsInline
          preload="none"
          poster={poster}
          onError={onError}
          onCanPlay={(event) => {
            event.currentTarget.play().catch(() => undefined);
          }}
          aria-label="Study Survivor product video"
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : poster ? (
        <Image
          src={poster}
          alt=""
          width={640}
          height={898}
          sizes="(max-width: 640px) 80vw, 320px"
          quality={70}
          className="mx-auto block h-auto max-h-[22rem] w-full object-contain"
        />
      ) : (
        <div className="h-full w-full bg-cocoa/80" aria-hidden />
      )}
      {shouldLoad ? (
        <button
          type="button"
          className="absolute bottom-3 right-3 rounded-full border border-cream/30 bg-cocoa/70 px-3 py-1.5 text-[11px] uppercase tracking-wider text-cream"
          onClick={() => {
            const next = !muted;
            setMuted(next);
            const node = videoRef.current;
            if (!node) return;
            node.muted = next;
            if (!next) node.play().catch(() => undefined);
          }}
        >
          {muted ? "Unmute" : "Mute"}
        </button>
      ) : null}
    </div>
  );
}

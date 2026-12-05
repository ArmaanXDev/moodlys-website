"use client";

import { useEffect, useRef, useState } from "react";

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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" },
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
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt=""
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
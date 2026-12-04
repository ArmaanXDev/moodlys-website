"use client";

import { useEffect, useRef, useState } from "react";

export function AutoplayProductVideo({
  src,
  poster,
  onError,
}: {
  src: string;
  poster?: string;
  onError?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    node.muted = true;
    const play = node.play();
    if (play) play.catch(() => undefined);
  }, [src]);

  return (
    <div className="relative mx-auto w-full overflow-hidden rounded-2xl border-2 border-gold/45 bg-cocoa">
      <video
        ref={videoRef}
        className="block h-auto max-h-[min(82vh,880px)] w-full object-contain"
        autoPlay
        muted={muted}
        loop
        playsInline
        preload="auto"
        poster={poster}
        onError={onError}
        onCanPlay={(event) => {
          event.currentTarget.play().catch(() => undefined);
        }}
        aria-label="Study Survivor product video"
      >
        <source src={src} type="video/mp4" />
      </video>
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
    </div>
  );
}

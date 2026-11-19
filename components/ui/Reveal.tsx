"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
  initialShown = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Set on above-the-fold blocks (e.g. hero) to avoid a hidden-then-reveal flash. */
  initialShown?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(initialShown);

  useEffect(() => {
    if (initialShown) return;
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    let cancelled = false;
    const reveal = () => {
      if (!cancelled) setShown(true);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);

    // Wait for paint so in-viewport blocks still animate (e.g. client nav to Shop).
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
          reveal();
          observer.disconnect();
        }
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [initialShown]);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "reveal-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

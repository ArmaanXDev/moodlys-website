"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { diwaliOffers } from "@/lib/config/offers";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};

const COLORS = ["#C8A66A", "#F7F0E5", "#E7D7C5", "#ffcf6b", "#ff8a3c"];

export function DiwaliAtmosphere() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 768px)");
    const sync = () => setAnimate(!reduceMotion.matches && !narrow.matches);
    sync();
    reduceMotion.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      reduceMotion.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!diwaliOffers.festiveEffects || !animate || !onHome) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let nextBurst = 40;
    let raf = 0;
    const particles: Particle[] = [];
    let running = true;

    let resizeTimer = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, width <= 768 ? 1.25 : 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const burst = (x: number, y: number) => {
      const count = width <= 768 ? 14 + Math.floor(Math.random() * 10) : 28 + Math.floor(Math.random() * 18);
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.2 + Math.random() * 3.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          max: 50 + Math.random() * 30,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: 1.2 + Math.random() * 2,
        });
      }
    };

    const tick = () => {
      if (!running) return;
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      if (frame >= nextBurst) {
        const side = Math.random();
        const x =
          side < 0.5
            ? 16 + Math.random() * Math.min(72, width * 0.12)
            : width - 16 - Math.random() * Math.min(72, width * 0.12);
        const y =
          Math.random() < 0.55
            ? 88 + Math.random() * 90
            : height * 0.72 + Math.random() * height * 0.2;
        burst(x, y);
        nextBurst = frame + 90 + Math.floor(Math.random() * 110);
      }
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        const alpha = 1 - p.life / p.max;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.life >= p.max) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      running = document.visibilityState === "visible";
      if (running) raf = requestAnimationFrame(tick);
      else cancelAnimationFrame(raf);
    };

    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate, onHome]);

  if (!diwaliOffers.festiveEffects || !onHome) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden mix-blend-screen"
      aria-hidden
      suppressHydrationWarning
    >
      {animate ? (
        <>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div className="sparkle-field hidden md:block">
            {Array.from({ length: 10 }).map((_, index) => {
              const edge = index % 2 === 0;
              return (
                <span
                  key={index}
                  className="sparkle"
                  style={{
                    left: edge ? `${4 + (index % 5)}%` : `${92 + (index % 5)}%`,
                    top: `${10 + ((index * 17) % 75)}%`,
                    animationDelay: `${index * 0.45}s`,
                  }}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}

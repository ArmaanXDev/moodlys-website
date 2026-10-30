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
  maxLife: number;
  color: string;
  size: number;
};

type Flash = {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
};

const COLORS = ["#C8A66A", "#F7F0E5", "#E7D7C5", "#ffcf6b", "#ff8a3c", "#fff6d6"];

const MAX_PARTICLES = 220;

function easeOutQuad(t: number) {
  return 1 - (1 - t) * (1 - t);
}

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
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let running = true;
    let lastTime = performance.now();
    let nextBurstAt = 0;
    const particles: Particle[] = [];
    const flashes: Flash[] = [];

    let resizeTimer = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const burst = (x: number, y: number) => {
      flashes.push({ x, y, life: 0, maxLife: 0.35, radius: 8 });
      const count = 32 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= MAX_PARTICLES) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.8 + Math.random() * 4.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: 1 + Math.random() * 2.2,
        });
      }
    };

    const scheduleBurst = (now: number) => {
      nextBurstAt = now + 2200 + Math.random() * 2800;
    };

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (now >= nextBurstAt) {
        const side = Math.random();
        const x =
          side < 0.5
            ? 20 + Math.random() * Math.min(80, width * 0.14)
            : width - 20 - Math.random() * Math.min(80, width * 0.14);
        const y =
          Math.random() < 0.5
            ? height * 0.62 + Math.random() * height * 0.28
            : height * 0.78 + Math.random() * Math.min(120, height * 0.12);
        burst(x, y);
        scheduleBurst(now);
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const f = flashes[i];
        f.life += dt;
        const t = f.life / f.maxLife;
        if (t >= 1) {
          flashes.splice(i, 1);
          continue;
        }
        const alpha = (1 - easeOutQuad(t)) * 0.35;
        const r = f.radius + t * 28;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grad.addColorStop(0, `rgba(255, 246, 214, ${alpha})`);
        grad.addColorStop(0.45, `rgba(200, 166, 106, ${alpha * 0.5})`);
        grad.addColorStop(1, "rgba(200, 166, 106, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.12 * dt * 60;
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        const t = p.life / p.maxLife;
        const alpha = 1 - easeOutQuad(t);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      running = document.visibilityState === "visible";
      if (running) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
      }
    };

    resize();
    scheduleBurst(performance.now());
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
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden opacity-90"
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

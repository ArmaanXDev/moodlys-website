"use client";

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

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  speed: number;
};

type BandRect = { left: number; top: number; width: number; height: number };

const SPARK_COLORS = [
  "#ffffff",
  "#fff6d6",
  "#ffd700",
  "#ff8a3c",
  "#ff5500",
  "#C8A66A",
  "#ffcf6b",
  "#e7d7c5",
];

function easeOutQuad(t: number) {
  return 1 - (1 - t) * (1 - t);
}

function readFestiveBands(): BandRect[] {
  if (typeof document === "undefined") return [];
  return Array.from(document.querySelectorAll("[data-festive-band]")).map((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  });
}

export function HomeFestiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!reduceMotion.matches);
    sync();
    reduceMotion.addEventListener("change", sync);
    return () => reduceMotion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!diwaliOffers.festiveEffects || !animate) return;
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
    let bands: BandRect[] = [];
    const isMobile = () => window.matchMedia("(max-width: 768px)").matches;
    const maxParticles = () => (isMobile() ? 120 : 220);

    const particles: Particle[] = [];
    const flashes: Flash[] = [];
    const rockets: Rocket[] = [];

    let resizeTimer = 0;
    const syncBands = () => {
      bands = readFestiveBands().filter((b) => b.width > 40 && b.height > 40);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.25 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncBands();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 100);
    };

    const pickBurstPoint = () => {
      syncBands();
      if (!bands.length) {
        return {
          x: width * 0.12 + Math.random() * width * 0.76,
          y: height * 0.35 + Math.random() * height * 0.45,
        };
      }
      const band = bands[Math.floor(Math.random() * bands.length)];
      const padX = Math.min(32, band.width * 0.08);
      const padY = Math.min(24, band.height * 0.08);
      return {
        x: band.left + padX + Math.random() * Math.max(8, band.width - padX * 2),
        y: band.top + padY + Math.random() * Math.max(8, band.height - padY * 2),
      };
    };

    const burst = (x: number, y: number, intensity = 1) => {
      flashes.push({ x, y, life: 0, maxLife: 0.38, radius: 9 * intensity });
      const count = Math.floor((isMobile() ? 22 : 34) * intensity + Math.random() * 14);
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= maxParticles()) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = (2 + Math.random() * 4.5) * intensity;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.45,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.5,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          size: 1 + Math.random() * 2.4 * intensity,
        });
      }
    };

    const launchRocket = (x: number, targetY: number, startY: number) => {
      rockets.push({ x, y: startY, targetY, speed: 6 + Math.random() * 3.5 });
    };

    const scheduleBurst = (now: number, soon = false) => {
      nextBurstAt = now + (soon ? 500 : 1100 + Math.random() * 1800);
    };

    const drawEffectsInClip = (dt: number) => {
      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const f = flashes[i];
        f.life += dt;
        const t = f.life / f.maxLife;
        if (t >= 1) {
          flashes.splice(i, 1);
          continue;
        }
        const alpha = (1 - easeOutQuad(t)) * 0.58;
        const r = f.radius + t * 32;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
        grad.addColorStop(0.4, `rgba(255, 200, 80, ${alpha * 0.55})`);
        grad.addColorStop(1, "rgba(255, 120, 40, 0)");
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
        p.vx *= 0.984;
        p.vy = p.vy * 0.984 + 0.12 * dt * 60;
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        const t = p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - easeOutQuad(t));
        ctx.fillStyle = p.color;
        ctx.shadowBlur = isMobile() ? 3 : 6;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.045, (now - lastTime) / 1000);
      lastTime = now;

      if (now >= nextBurstAt && bands.length > 0) {
        const { x, y } = pickBurstPoint();
        if (Math.random() < 0.5) {
          const band = bands.find((b) => x >= b.left && x <= b.left + b.width) ?? bands[0];
          launchRocket(x, y, band.top + band.height - 4);
        } else {
          burst(x, y, 0.8 + Math.random() * 0.3);
        }
        scheduleBurst(now);
      }

      for (let r = rockets.length - 1; r >= 0; r -= 1) {
        const rocket = rockets[r];
        rocket.y -= rocket.speed * dt * 60;
        if (rocket.y <= rocket.targetY) {
          burst(rocket.x, rocket.targetY, 1);
          rockets.splice(r, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      syncBands();
      if (bands.length === 0) {
        raf = requestAnimationFrame(tick);
        return;
      }

      for (const rocket of rockets) {
        ctx.save();
        const band = bands.find(
          (b) => rocket.x >= b.left && rocket.x <= b.left + b.width,
        );
        if (band) {
          ctx.beginPath();
          ctx.rect(band.left, band.top, band.width, band.height);
          ctx.clip();
        }
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "#ffd700";
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const band of bands) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(band.left, band.top, band.width, band.height);
        ctx.clip();
        drawEffectsInClip(dt);
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => syncBands();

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
    window.setTimeout(() => {
      syncBands();
      if (bands.length) {
        const start = pickBurstPoint();
        burst(start.x, start.y, 1);
        scheduleBurst(performance.now(), true);
      }
    }, 200);

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [animate]);

  if (!diwaliOffers.festiveEffects || !animate) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[12] h-full w-full"
      aria-hidden
    />
  );
}

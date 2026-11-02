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

type DotLight = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  pulse: number;
  size: number;
  color: string;
};

type BandRect = { left: number; top: number; width: number; height: number };

const SPARK_COLORS = [
  "#ffffff",
  "#fff6d6",
  "#ffd700",
  "#ff8a3c",
  "#C8A66A",
  "#ffcf6b",
  "#e7d7c5",
];

const DOT_COLORS = ["#fff6d6", "#ffd700", "#C8A66A", "#ffcf6b", "#ffffff"];

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function readFestiveBands(): BandRect[] {
  if (typeof document === "undefined") return [];
  return Array.from(document.querySelectorAll("[data-festive-band]")).map((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  });
}

function readBurstZones(): BandRect[] {
  if (typeof document === "undefined") return [];
  return Array.from(document.querySelectorAll("[data-festive-burst-zone]")).map((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  });
}

function pointInBand(x: number, y: number, band: BandRect, pad = 0) {
  return (
    x >= band.left - pad &&
    x <= band.left + band.width + pad &&
    y >= band.top - pad &&
    y <= band.top + band.height + pad
  );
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
    let welcomeBurstDone = false;
    let bands: BandRect[] = [];
    const isMobile = () => window.matchMedia("(max-width: 768px)").matches;
    const maxParticles = () => (isMobile() ? 90 : 160);
    const maxDots = () => (isMobile() ? 18 : 36);

    const particles: Particle[] = [];
    const flashes: Flash[] = [];
    const dotLights: DotLight[] = [];

    let resizeTimer = 0;
    const syncBands = () => {
      bands = readFestiveBands().filter((b) => b.width > 40 && b.height > 40);
    };

    const seedDotLights = () => {
      dotLights.length = 0;
      const cap = maxDots();
      for (const band of bands) {
        const count = Math.max(4, Math.floor(cap / Math.max(1, bands.length)));
        for (let i = 0; i < count; i += 1) {
          dotLights.push({
            x: band.left + Math.random() * band.width,
            y: band.top + Math.random() * band.height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: -0.15 - Math.random() * 0.45,
            phase: Math.random() * Math.PI * 2,
            pulse: 0.8 + Math.random() * 0.6,
            size: 1.2 + Math.random() * 2.2,
            color: DOT_COLORS[Math.floor(Math.random() * DOT_COLORS.length)],
          });
        }
      }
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
      seedDotLights();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 100);
    };

    const pickWelcomeBurstPoint = () => {
      const zones = readBurstZones().filter((z) => z.width > 48 && z.height > 48);
      if (!zones.length) return null;
      const zone = zones[Math.floor(Math.random() * zones.length)];
      const padX = Math.min(24, zone.width * 0.12);
      const padY = Math.min(24, zone.height * 0.12);
      return {
        x: zone.left + padX + Math.random() * Math.max(8, zone.width - padX * 2),
        y: zone.top + padY + Math.random() * Math.max(8, zone.height - padY * 2),
      };
    };

    const burst = (x: number, y: number, intensity = 1) => {
      flashes.push({ x, y, life: 0, maxLife: 0.65 + Math.random() * 0.25, radius: 8 * intensity });
      const count = Math.floor((isMobile() ? 16 : 24) * intensity + Math.random() * 10);
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= maxParticles()) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.9 + Math.random() * 2.2) * intensity;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.85,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          size: 0.9 + Math.random() * 2 * intensity,
        });
      }
    };

    const update = (dt: number) => {
      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        flashes[i].life += dt;
        if (flashes[i].life >= flashes[i].maxLife) flashes.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 0.988;
        p.vy = p.vy * 0.988 + 0.06 * dt * 60;
        p.x += p.vx * dt * 45;
        p.y += p.vy * dt * 45;
      }

      for (const dot of dotLights) {
        dot.x += dot.vx * dt * 28;
        dot.y += dot.vy * dt * 28;
        dot.phase += dt * dot.pulse;
        const band = bands.find((b) => pointInBand(dot.x, dot.y, b));
        if (!band && bands.length > 0) {
          const b = bands[Math.floor(Math.random() * bands.length)];
          dot.x = b.left + Math.random() * b.width;
          dot.y = b.top + b.height * (0.65 + Math.random() * 0.3);
          dot.vx = (Math.random() - 0.5) * 0.32;
          dot.vy = -0.1 - Math.random() * 0.32;
          continue;
        }
        if (!band) continue;
        if (dot.x < band.left + 6 || dot.x > band.left + band.width - 6) {
          dot.vx *= -0.9;
        }
        if (dot.y < band.top + 10) {
          dot.y = band.top + 12;
          dot.vy = Math.abs(dot.vy) * 0.4;
        }
        if (dot.y > band.top + band.height - 6) {
          dot.y = band.top + band.height - 8;
          dot.vy = -0.1 - Math.random() * 0.28;
        }
      }
    };

    const drawInBand = (band: BandRect, now: number) => {
      const tSec = now / 1000;

      for (const dot of dotLights) {
        if (!pointInBand(dot.x, dot.y, band, 4)) continue;
        const twinkle = 0.35 + 0.65 * ((Math.sin(dot.phase + tSec * 1.2) + 1) / 2);
        ctx.globalAlpha = twinkle * 0.85;
        ctx.fillStyle = dot.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = dot.color;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 246, 214, ${twinkle * 0.12})`;
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const drawWelcomeSparks = () => {
      const zones = readBurstZones().filter((z) => z.width > 48 && z.height > 48);
      if (!zones.length || (particles.length === 0 && flashes.length === 0)) return;

      for (const zone of zones) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(zone.left, zone.top, zone.width, zone.height);
        ctx.clip();

        for (const f of flashes) {
          if (
            f.x < zone.left - 20 ||
            f.x > zone.left + zone.width + 20 ||
            f.y < zone.top - 20 ||
            f.y > zone.top + zone.height + 20
          ) {
            continue;
          }
          const t = f.life / f.maxLife;
          const alpha = (1 - easeOutCubic(t)) * 0.48;
          const r = f.radius + t * 26;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
          grad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
          grad.addColorStop(0.45, `rgba(255, 200, 80, ${alpha * 0.5})`);
          grad.addColorStop(1, "rgba(255, 120, 40, 0)");
          ctx.fillStyle = grad;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const p of particles) {
          if (
            p.x < zone.left - 6 ||
            p.x > zone.left + zone.width + 6 ||
            p.y < zone.top - 6 ||
            p.y > zone.top + zone.height + 6
          ) {
            continue;
          }
          const t = p.life / p.maxLife;
          ctx.globalAlpha = Math.max(0, 1 - easeOutCubic(t));
          ctx.fillStyle = p.color;
          ctx.shadowBlur = isMobile() ? 4 : 7;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - t * 0.15), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      syncBands();
      update(dt);

      ctx.clearRect(0, 0, width, height);

      drawWelcomeSparks();

      for (const band of bands) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(band.left, band.top, band.width, band.height);
        ctx.clip();
        drawInBand(band, now);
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
      seedDotLights();
      if (!welcomeBurstDone) {
        const start = pickWelcomeBurstPoint();
        if (start) {
          burst(start.x, start.y, 0.85);
          welcomeBurstDone = true;
        }
      }
    }, 480);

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

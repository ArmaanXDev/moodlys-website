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

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  speed: number;
};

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

export function DiwaliAtmosphere() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animate, setAnimate] = useState(false);
  const [crackerPulse, setCrackerPulse] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!reduceMotion.matches);
    sync();
    reduceMotion.addEventListener("change", sync);
    return () => reduceMotion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!diwaliOffers.festiveEffects || !animate || !onHome) return;

    const pulseTimer = window.setInterval(() => {
      setCrackerPulse((n) => n + 1);
    }, 2400 + Math.random() * 1200);

    return () => window.clearInterval(pulseTimer);
  }, [animate, onHome]);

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
    const isMobile = () => window.matchMedia("(max-width: 768px)").matches;
    const maxParticles = () => (isMobile() ? 140 : 260);

    const particles: Particle[] = [];
    const flashes: Flash[] = [];
    const rockets: Rocket[] = [];

    let resizeTimer = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.25 : 1.75);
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

    const burst = (x: number, y: number, intensity = 1) => {
      flashes.push({
        x,
        y,
        life: 0,
        maxLife: 0.42,
        radius: 10 * intensity,
      });
      const count = Math.floor((isMobile() ? 28 : 40) * intensity + Math.random() * 18);
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= maxParticles()) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = (2.4 + Math.random() * 5.5) * intensity;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.55,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.55,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          size: 1.2 + Math.random() * 2.8 * intensity,
        });
      }
    };

    const launchRocket = (x: number, targetY: number) => {
      rockets.push({
        x,
        y: height + 8,
        targetY,
        speed: 7 + Math.random() * 4,
      });
    };

    const scheduleBurst = (now: number, soon = false) => {
      nextBurstAt = now + (soon ? 400 : 900 + Math.random() * 1600);
    };

    const randomBurstSite = () => {
      const side = Math.random();
      const x =
        side < 0.5
          ? 24 + Math.random() * Math.min(100, width * 0.16)
          : width - 24 - Math.random() * Math.min(100, width * 0.16);
      const y = height * 0.55 + Math.random() * height * 0.32;
      return { x, y };
    };

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (now >= nextBurstAt) {
        const { x, y } = randomBurstSite();
        if (Math.random() < 0.55) {
          launchRocket(x, y);
        } else {
          burst(x, y, 0.85 + Math.random() * 0.35);
        }
        scheduleBurst(now);
      }

      for (let r = rockets.length - 1; r >= 0; r -= 1) {
        const rocket = rockets[r];
        rocket.y -= rocket.speed * dt * 60;
        if (rocket.y <= rocket.targetY) {
          burst(rocket.x, rocket.targetY, 1.15);
          rockets.splice(r, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      for (const rocket of rockets) {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#ffd700";
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#ff8a3c";
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.strokeStyle = "rgba(255, 200, 100, 0.55)";
        ctx.lineWidth = 2;
        ctx.moveTo(rocket.x, rocket.y + 4);
        ctx.lineTo(rocket.x, rocket.y + 16);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        const f = flashes[i];
        f.life += dt;
        const t = f.life / f.maxLife;
        if (t >= 1) {
          flashes.splice(i, 1);
          continue;
        }
        const alpha = (1 - easeOutQuad(t)) * 0.72;
        const r = f.radius + t * 36;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
        grad.addColorStop(0.35, `rgba(255, 200, 80, ${alpha * 0.65})`);
        grad.addColorStop(0.7, `rgba(255, 120, 40, ${alpha * 0.25})`);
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
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + 0.14 * dt * 60;
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        const t = p.life / p.maxLife;
        const alpha = 1 - easeOutQuad(t);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = isMobile() ? 4 : 7;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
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
    const start = { ...randomBurstSite() };
    burst(start.x, start.y, 1.2);
    scheduleBurst(performance.now(), true);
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
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden opacity-95"
      aria-hidden
      suppressHydrationWarning
    >
      {animate ? (
        <>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <div className="cracker-anchors" aria-hidden>
            <span
              key={`l-${crackerPulse}`}
              className="cracker-anchor cracker-anchor-left cracker-pop"
            />
            <span
              key={`r-${crackerPulse}`}
              className="cracker-anchor cracker-anchor-right cracker-pop"
              style={{ animationDelay: "0.35s" }}
            />
          </div>
          <div className="sparkle-field">
            {Array.from({ length: 12 }).map((_, index) => {
              const edge = index % 2 === 0;
              return (
                <span
                  key={index}
                  className="sparkle"
                  style={{
                    left: edge ? `${3 + (index % 5)}%` : `${91 + (index % 5)}%`,
                    top: `${8 + ((index * 17) % 78)}%`,
                    animationDelay: `${index * 0.38}s`,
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

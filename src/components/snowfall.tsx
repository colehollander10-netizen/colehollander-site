"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useSnowSeason } from "@/lib/season";
import type { RainIntensity, SnowIntensity } from "@/lib/weather";

type SnowfallProps = {
  snowing: boolean;
  raining: boolean;
  snowIntensity: SnowIntensity | null;
  rainIntensity: RainIntensity | null;
};

function SnowCanvas({ intensity }: { intensity: SnowIntensity }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const count = intensity === "light" ? 36 : 64;

    type Flake = {
      x: number;
      y: number;
      r: number;
      speed: number;
      drift: number;
      phase: number;
      opacity: number;
    };

    let flakes: Flake[] = [];

    const spawn = (scatter: boolean): Flake => ({
      x: Math.random() * width,
      y: scatter ? Math.random() * height : -8,
      r: 1.2 + Math.random() * 2,
      speed: 7 + Math.random() * 12,
      drift: -10 + Math.random() * 20,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.5 + Math.random() * 0.35,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    flakes = Array.from({ length: count }, () => spawn(true));

    let frame = 0;
    let last = performance.now();
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.phase += dt * 0.55;
        flake.y += flake.speed * dt;
        flake.x += Math.sin(flake.phase) * flake.drift * dt * 0.2 + flake.drift * dt * 0.06;
        if (flake.y - flake.r > height + 4) Object.assign(flake, spawn(false));
        if (flake.x < -10) flake.x = width + 10;
        if (flake.x > width + 10) flake.x = -10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        // Blue-gray, because white flakes vanish on the cream page.
        ctx.fillStyle = `rgba(125, 155, 195, ${flake.opacity})`;
        ctx.fill();
      }

      frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      // A tab opened in the background still has its first frame waiting, so
      // cancel on the way back too, or two loops would run.
      cancelAnimationFrame(frame);
      if (document.hidden) {
        running = false;
        return;
      }
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intensity]);

  // Behind the text and books, so flakes never cover what is being read.
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[-1]"
    />
  );
}


function RainCanvas({ intensity }: { intensity: RainIntensity }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const count = intensity === "light" ? 22 : 40;

    type Drop = {
      x: number;
      y: number;
      len: number;
      speed: number;
      slant: number;
      width: number;
      opacity: number;
    };

    let drops: Drop[] = [];

    const spawn = (scatter: boolean): Drop => ({
      x: Math.random() * width,
      y: scatter ? Math.random() * height : -18,
      len: 8 + Math.random() * 10,
      speed: 320 + Math.random() * 180,
      slant: 0.18 + Math.random() * 0.08,
      width: 0.7 + Math.random() * 0.4,
      opacity: 0.38 + Math.random() * 0.28,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    drops = Array.from({ length: count }, () => spawn(true));

    let frame = 0;
    let last = performance.now();
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      for (const drop of drops) {
        drop.y += drop.speed * dt;
        drop.x += drop.slant * drop.speed * dt;
        if (drop.y - drop.len > height + 4) Object.assign(drop, spawn(false));
        if (drop.x > width + 12) drop.x = -12;
        if (drop.x < -12) drop.x = width + 12;

        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + drop.slant * drop.len, drop.y + drop.len);
        ctx.lineWidth = drop.width;
        ctx.strokeStyle = `rgba(90, 115, 140, ${drop.opacity})`;
        ctx.stroke();
      }

      frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      // A tab opened in the background still has its first frame waiting, so
      // cancel on the way back too, or two loops would run.
      cancelAnimationFrame(frame);
      if (document.hidden) {
        running = false;
        return;
      }
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intensity]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}

function SnowfallInner({
  snowing,
  raining,
  snowIntensity,
  rainIntensity,
}: SnowfallProps) {
  const params = useSearchParams();
  const winter = useSnowSeason();
  const forcedSnow = winter || params.get("snow") === "1";
  const forcedRain = params.get("rain") === "1";
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  if (reduced) return null;
  // Winter or ?snow=1 wins over rain and ?rain=1.
  if (forcedSnow || (!forcedRain && snowing)) {
    return <SnowCanvas intensity={snowIntensity ?? "steady"} />;
  }
  if (forcedRain || raining) {
    return <RainCanvas intensity={rainIntensity ?? "steady"} />;
  }
  return null;
}

export function Snowfall(props: SnowfallProps) {
  return (
    <Suspense fallback={null}>
      <SnowfallInner {...props} />
    </Suspense>
  );
}

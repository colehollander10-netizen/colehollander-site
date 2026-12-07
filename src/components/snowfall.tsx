"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import type { SnowIntensity } from "@/lib/weather";

type SnowfallProps = {
  snowing: boolean;
  intensity: SnowIntensity | null;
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
    const count = intensity === "light" ? 26 : 46;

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
      r: 0.7 + Math.random() * 1.7,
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
    const dark = window.matchMedia("(prefers-color-scheme: dark)");

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const isDark = dark.matches;

      for (const flake of flakes) {
        flake.phase += dt * 0.55;
        flake.y += flake.speed * dt;
        flake.x += Math.sin(flake.phase) * flake.drift * dt * 0.2 + flake.drift * dt * 0.06;
        if (flake.y - flake.r > height + 4) Object.assign(flake, spawn(false));
        if (flake.x < -10) flake.x = width + 10;
        if (flake.x > width + 10) flake.x = -10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity * 0.8})`;
          ctx.shadowColor = "rgba(190, 210, 240, 0.4)";
          ctx.shadowBlur = 3;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${0.75 + flake.opacity * 0.25})`;
          ctx.shadowColor = "rgba(110, 130, 160, 0.5)";
          ctx.shadowBlur = 2.4;
        }
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(frame);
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

function SnowfallInner({ snowing, intensity }: SnowfallProps) {
  const params = useSearchParams();
  const forced = params.get("snow") === "1";
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  if (reduced) return null;
  if (!forced && !snowing) return null;

  return <SnowCanvas intensity={intensity ?? "steady"} />;
}

export function Snowfall(props: SnowfallProps) {
  return (
    <Suspense fallback={null}>
      <SnowfallInner {...props} />
    </Suspense>
  );
}

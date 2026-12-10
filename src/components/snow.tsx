"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number };

// About one flake per 9,000 px² of screen, so a phone and a wide monitor
// look equally snowy, up to a ceiling for very large screens.
const AREA_PER_FLAKE = 9000;
const MAX_FLAKES = 400;

// Falling snow over the whole page. It never takes clicks, pauses while the
// tab is hidden, and holds still for visitors who prefer reduced motion.
export function Snow({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  // Redraws the still frame; the animation picks the color up on its own.
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    colorRef.current = color;
    redrawRef.current();
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches;
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const flake = (y: number): Flake => ({
      x: Math.random() * width,
      y,
      r: 1 + Math.random() * 2.2,
      speed: 18 + Math.random() * 42,
      drift: 6 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colorRef.current;
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(Math.round((width * height) / AREA_PER_FLAKE), MAX_FLAKES);
      flakes = Array.from({ length: count }, (_, i) => {
        const f = flakes[i];
        // A flake left outside a smaller window starts again inside it.
        return f && f.x <= width && f.y <= height ? f : flake(Math.random() * height);
      });
      if (still) draw();
    };
    redrawRef.current = () => {
      if (still) draw();
    };

    const tick = (now: number) => {
      // Cap the step so a long pause doesn't teleport the flakes.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      for (const f of flakes) {
        f.phase += dt;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y - f.r > height) Object.assign(f, flake(-f.r));
        if (f.x < -f.r) f.x = width + f.r;
        else if (f.x > width + f.r) f.x = -f.r;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (still || frame || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const visibility = () => (document.hidden ? stop() : start());
    // Reduce Motion can be switched on while the snow is falling.
    const motionChange = () => {
      still = motion.matches;
      if (still) {
        stop();
        draw();
      } else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", motionChange);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", motionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      // Above the opened book (z-50), so it snows on that too.
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}

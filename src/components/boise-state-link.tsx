"use client";

import Image from "next/image";
import { useRef } from "react";

const BURST_MS = 1200;
const THROTTLE_MS = 1800;
const PARTICLE_MIN = 16;
const PARTICLE_MAX = 24;
const SIZE_MIN = 24;
const SIZE_MAX = 40;

type Particle = {
  el: HTMLImageElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  gravity: number;
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function burstFrom(origin: DOMRect) {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.broncoBurst = "";
  layer.className = "pointer-events-none fixed inset-0 z-50 overflow-hidden";
  document.body.appendChild(layer);

  const ox = origin.left + origin.width / 2;
  const oy = origin.top + origin.height / 2;
  const count =
    PARTICLE_MIN + Math.floor(Math.random() * (PARTICLE_MAX - PARTICLE_MIN + 1));
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const el = document.createElement("img");
    el.src = "/bronco-head.png";
    el.alt = "";
    const size = SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN);
    el.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:auto;will-change:transform,opacity`;
    layer.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const speed = 260 + Math.random() * 440;
    particles.push({
      el,
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 220,
      rot: Math.random() * 360,
      vr: (Math.random() * 2 - 1) * 560,
      gravity: 820 + Math.random() * 420,
    });
  }

  const start = performance.now();
  const tick = (now: number) => {
    const t = (now - start) / 1000;
    const duration = BURST_MS / 1000;
    // Stay fully opaque through the first half, then fade out.
    const fadeStart = duration * 0.55;
    const fade = t < fadeStart ? 1 : Math.max(0, 1 - (t - fadeStart) / (duration - fadeStart));
    for (const particle of particles) {
      const x = particle.x + particle.vx * t;
      const y = particle.y + particle.vy * t + 0.5 * particle.gravity * t * t;
      const rot = particle.rot + particle.vr * t;
      particle.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rot}deg)`;
      particle.el.style.opacity = String(fade);
    }
    if (t < duration) {
      requestAnimationFrame(tick);
      return;
    }
    layer.remove();
  };
  requestAnimationFrame(tick);
}

export function BoiseStateLink({ className }: { className: string }) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const lastBurst = useRef(-Infinity);

  const celebrate = () => {
    if (prefersReducedMotion()) return;
    const now = performance.now();
    if (now - lastBurst.current < THROTTLE_MS) return;
    const origin = rootRef.current?.getBoundingClientRect();
    if (!origin) return;
    lastBurst.current = now;
    burstFrom(origin);
  };

  return (
    <button
      ref={rootRef}
      type="button"
      data-bronco-link=""
      className={`${className} relative cursor-default decoration-dotted decoration-foreground/40`}
      onMouseEnter={celebrate}
      onFocus={celebrate}
      onClick={celebrate}
    >
      <Image
        src="/boise-state-mark.png"
        alt=""
        width={14}
        height={14}
        className="mr-1 inline-block size-3.5 -translate-y-px rounded dark:brightness-175"
      />
      Boise State
    </button>
  );
}

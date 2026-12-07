"use client";

import Image from "next/image";
import { useRef } from "react";

const BURST_MS = 1200;
const THROTTLE_MS = 1800;
const HORSE_MIN = 16;
const HORSE_MAX = 24;

type Horse = {
  el: HTMLSpanElement;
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
  const count = HORSE_MIN + Math.floor(Math.random() * (HORSE_MAX - HORSE_MIN + 1));
  const horses: Horse[] = [];

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.textContent = "🐎";
    const size = 16 + Math.random() * 14;
    el.style.cssText = `position:absolute;left:0;top:0;font-size:${size}px;line-height:1;will-change:transform,opacity`;
    layer.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const speed = 260 + Math.random() * 440;
    horses.push({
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
    const fade = Math.max(0, 1 - t / duration);
    for (const horse of horses) {
      const x = horse.x + horse.vx * t;
      const y = horse.y + horse.vy * t + 0.5 * horse.gravity * t * t;
      const rot = horse.rot + horse.vr * t;
      horse.el.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
      horse.el.style.opacity = String(fade);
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
  const linkRef = useRef<HTMLAnchorElement>(null);
  const lastBurst = useRef(0);

  const celebrate = () => {
    if (prefersReducedMotion()) return;
    const now = performance.now();
    if (now - lastBurst.current < THROTTLE_MS) return;
    const origin = linkRef.current?.getBoundingClientRect();
    if (!origin) return;
    lastBurst.current = now;
    burstFrom(origin);
  };

  return (
    <a
      ref={linkRef}
      href="https://www.boisestate.edu"
      data-bronco-link=""
      className={`${className} group/bsu relative`}
      onMouseEnter={celebrate}
      onFocus={celebrate}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2.5 -translate-x-1/2 rounded-md bg-[#0033A0] px-1.5 py-1 text-[10px] leading-none font-semibold tracking-wide whitespace-nowrap text-white no-underline opacity-0 shadow-sm ring-1 ring-[#FC6D27]/90 transition-opacity duration-100 group-hover/bsu:opacity-100 group-hover/bsu:delay-100 group-hover/bsu:duration-200 group-focus-visible/bsu:opacity-100"
      >
        Go Broncos!
      </span>
      <Image
        src="/boise-state-mark.png"
        alt=""
        width={14}
        height={14}
        className="mr-1 inline-block size-3.5 -translate-y-px rounded"
      />
      Boise State
    </a>
  );
}

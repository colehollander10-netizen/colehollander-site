"use client";

import { useHolidays } from "@/lib/season";

const TILE = 220;
// Enough swags for a very wide screen; the row is centered and clipped.
const TILES = 18;
// Each bulb's spot on the swag (x, y), and its color.
const BULBS = [
  [22, 13, "#cf2a2c"],
  [66, 24, "#e2a63a"],
  [110, 28, "#3f7d4e"],
  [154, 24, "#cf2a2c"],
  [198, 13, "#e2a63a"],
] as const;

// A string of lights along the top of every page, up for the holidays.
export function StringLights() {
  if (!useHolidays()) return null;
  return (
    <div
      aria-hidden
      data-string-lights=""
      className="pointer-events-none absolute inset-x-0 top-0 flex justify-center overflow-hidden motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000"
    >
      {Array.from({ length: TILES }, (_, tile) => (
        <svg key={tile} width={TILE} height={48} viewBox={`0 0 ${TILE} 48`} className="shrink-0">
          <path d={`M0 0Q${TILE / 2} 56 ${TILE} 0`} fill="none" stroke="#3b4a3f" strokeWidth={1.25} />
          {BULBS.map(([x, y, color], i) => (
            <g
              key={x}
              className="motion-safe:animate-[twinkle_3.2s_ease-in-out_infinite]"
              style={{ animationDelay: `${-((tile * 5 + i) * 1.3) % 3.2}s` }}
            >
              <circle cx={x} cy={y + 8} r={9} fill={color} opacity={0.16} />
              <rect x={x - 2} y={y - 2} width={4} height={4} rx={0.8} fill="#3b4a3f" />
              <path d={`M${x} ${y + 14}c-5-4-4.4-12 0-12s5 8 0 12z`} fill={color} />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}

// Sits on the portrait's cap for the holidays.
export function SantaHat({ className }: { className: string }) {
  if (!useHolidays()) return null;
  return (
    <svg aria-hidden data-santa-hat="" viewBox="0 0 80 52" className={`pointer-events-none ${className}`}>
      <path d="M10 40C14 18 30 4 46 5c14 1 22 10 25 24-6-6-11-8-16-7 5 5 8 11 9 18z" fill="#cf2a2c" />
      <path d="M46 14c5 1 8 4 9 8 5-1 10 1 16 7" fill="none" stroke="#9c1c20" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={71} cy={31} r={6} fill="#fff" stroke="#d9d2c6" />
      <rect x={5} y={37} width={64} height={12} rx={6} fill="#fff" stroke="#d9d2c6" />
    </svg>
  );
}

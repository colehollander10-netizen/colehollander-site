"use client";

import { SnowflakeIcon } from "lucide-react";

import { setSnowChoice, useSnowChoice } from "@/lib/snow-choice";

// The Snow button, at the bottom of every page. Snow falls through <Snowfall>.
export function SiteFooter() {
  const snow = useSnowChoice() === "on";

  return (
    <footer className="mt-24 flex h-5 text-muted-foreground">
      {/* The button is 20px tall; the ::after pads the tap area to 40. */}
      <button
        type="button"
        className="relative inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-pressed:text-foreground after:absolute after:-inset-2.5"
        aria-pressed={snow}
        onClick={() => setSnowChoice(!snow)}
      >
        <SnowflakeIcon className="size-3.5" aria-hidden />
        Snow
      </button>
    </footer>
  );
}

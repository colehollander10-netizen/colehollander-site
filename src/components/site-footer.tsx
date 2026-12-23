"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SnowflakeIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { setSnowChoice, useSnowChoice } from "@/lib/snow-choice";

// The buttons are 20px tall; the ::after pads the tap area to 40.
const button =
  "relative inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-pressed:text-foreground after:absolute after:-inset-2.5";

// The theme exists only in the browser, so the buttons appear once the page
// has hydrated; the footer keeps its height so nothing shifts.
const noop = () => () => {};
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

// Light/dark switch and the Snow button, at the bottom of every page. The
// theme follows the system setting until a visitor picks one. Snow falls
// through <Snowfall>, which also starts on its own when it snows in Boise.
export function SiteFooter() {
  const hydrated = useHydrated();
  const { resolvedTheme, setTheme } = useTheme();
  const snow = useSnowChoice();
  const dark = resolvedTheme === "dark";

  return (
    <footer className="mt-24 flex h-5 gap-5 text-muted-foreground">
      {hydrated && (
        <>
          <button
            type="button"
            className={button}
            onClick={() => setTheme(dark ? "light" : "dark")}
          >
            {dark ? (
              <SunIcon className="size-3.5" aria-hidden />
            ) : (
              <MoonIcon className="size-3.5" aria-hidden />
            )}
            {dark ? "Light mode" : "Dark mode"}
          </button>
          <button
            type="button"
            className={button}
            aria-pressed={snow}
            onClick={() => setSnowChoice(!snow)}
          >
            <SnowflakeIcon className="size-3.5" aria-hidden />
            Snow
          </button>
        </>
      )}
    </footer>
  );
}

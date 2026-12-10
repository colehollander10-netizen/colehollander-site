"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MoonIcon, SnowflakeIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Snow } from "@/components/snow";

const SNOW_KEY = "snow";

const button =
  "inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-pressed:text-foreground";

// The theme and the stored snow choice exist only in the browser, so the
// buttons render once the page has hydrated.
const subscribe = () => () => {};
function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

function readSnow() {
  try {
    return localStorage.getItem(SNOW_KEY) === "on";
  } catch {
    return false;
  }
}

// Light/dark switch and the snow toggle, at the bottom of every page. The
// theme starts from the system setting until a visitor picks one.
export function SiteFooter() {
  const hydrated = useHydrated();
  const { resolvedTheme, setTheme } = useTheme();
  const [snow, setSnow] = useState(false);

  useEffect(() => {
    // Reading localStorage has to wait for the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSnow(readSnow());
  }, []);

  const toggleSnow = () => {
    const next = !snow;
    setSnow(next);
    try {
      localStorage.setItem(SNOW_KEY, next ? "on" : "off");
    } catch {
      // Private mode or blocked storage: the choice lasts for this visit.
    }
  };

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
            {dark ? <SunIcon className="size-3.5" aria-hidden /> : <MoonIcon className="size-3.5" aria-hidden />}
            {dark ? "Light mode" : "Dark mode"}
          </button>
          <button type="button" className={button} aria-pressed={snow} onClick={toggleSnow}>
            <SnowflakeIcon className="size-3.5" aria-hidden />
            Snow
          </button>
        </>
      )}
      {snow && <Snow color={dark ? "rgb(255 255 255 / 0.85)" : "rgb(120 140 165 / 0.55)"} />}
    </footer>
  );
}

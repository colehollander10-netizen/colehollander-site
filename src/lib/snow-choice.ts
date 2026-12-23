"use client";

import { useSyncExternalStore } from "react";

import { isSnowSeason } from "@/lib/season";

// Whether snow is on. It falls by default all winter; the footer's Snow button
// overrides that until the tab closes, so the next visit starts fresh.
const KEY = "snow";
const CHANGE = "snow-choice";

export type SnowChoice = "on" | "off" | null;

function read(): SnowChoice {
  const byDefault = isSnowSeason(new Date()) ? "on" : null;
  try {
    const stored = sessionStorage.getItem(KEY);
    return stored === "on" || stored === "off" ? stored : byDefault;
  } catch {
    return byDefault;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

// Null on the server and during hydration. Null in the browser means no one
// chose and it is not winter, so the live Boise weather decides.
export function useSnowChoice() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function setSnowChoice(on: boolean) {
  try {
    sessionStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Blocked storage: the button cannot override the default.
  }
  window.dispatchEvent(new Event(CHANGE));
}

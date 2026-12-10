"use client";

import { useSyncExternalStore } from "react";

// The footer's Snow button, remembered in this browser. The footer and the
// snowfall both read it; a change in another tab arrives as a storage event.
const KEY = "snow";
const CHANGE = "snow-choice";

function read() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Off on the server and during hydration, then the stored choice.
export function useSnowChoice() {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function setSnowChoice(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode or blocked storage: nothing is remembered.
  }
  window.dispatchEvent(new Event(CHANGE));
}

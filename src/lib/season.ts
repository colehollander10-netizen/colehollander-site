"use client";

import { useSyncExternalStore } from "react";

// December through February: snow always falls.
export const isSnowSeason = (date: Date) => [11, 0, 1].includes(date.getMonth());

// Pages are prerendered, so the date is read in the visitor's browser.
const noop = () => () => {};
export function useSnowSeason() {
  return useSyncExternalStore(noop, () => isSnowSeason(new Date()), () => false);
}

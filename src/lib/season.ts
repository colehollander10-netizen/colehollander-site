"use client";

import { useSyncExternalStore } from "react";

// December through February: snow always falls.
export const isSnowSeason = (date: Date) => [11, 0, 1].includes(date.getMonth());

// December 1 through New Year's Day: the decorations are up.
export const isHolidays = (date: Date) =>
  date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() === 1);

// Pages are prerendered, so the date is read in the visitor's browser.
const noop = () => () => {};
export function useSnowSeason() {
  return useSyncExternalStore(noop, () => isSnowSeason(new Date()), () => false);
}
export function useHolidays() {
  return useSyncExternalStore(noop, () => isHolidays(new Date()), () => false);
}

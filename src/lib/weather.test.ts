import { describe, expect, it } from "vitest";

import {
  SNOW_CODES,
  conditionFor,
  isSnowing,
  isWinterSeason,
  snowIntensity,
  weatherLine,
} from "./weather";

describe("conditionFor", () => {
  it("uses short lowercase words for the common codes", () => {
    expect(conditionFor(0)).toBe("clear");
    expect(conditionFor(1)).toBe("clear");
    expect(conditionFor(2)).toBe("partly cloudy");
    expect(conditionFor(3)).toBe("cloudy");
    expect(conditionFor(45)).toBe("foggy");
    expect(conditionFor(61)).toBe("light rain");
    expect(conditionFor(63)).toBe("raining");
    expect(conditionFor(71)).toBe("light snow");
    expect(conditionFor(73)).toBe("snowing");
    expect(conditionFor(75)).toBe("heavy snow");
    expect(conditionFor(85)).toBe("light snow");
    expect(conditionFor(86)).toBe("snowing");
  });

  it("returns null for an unknown code", () => {
    expect(conditionFor(200)).toBeNull();
  });
});

describe("isSnowing and snowIntensity", () => {
  it("treats snow and snow shower codes as snow", () => {
    for (const code of SNOW_CODES) {
      expect(isSnowing(code)).toBe(true);
    }
  });

  it("does not treat clear sky or rain as snow", () => {
    expect(isSnowing(0)).toBe(false);
    expect(isSnowing(3)).toBe(false);
    expect(isSnowing(61)).toBe(false);
    expect(isSnowing(80)).toBe(false);
    expect(snowIntensity(0)).toBeNull();
  });

  it("uses a lighter field for slight snow and slight snow showers", () => {
    expect(snowIntensity(71)).toBe("light");
    expect(snowIntensity(77)).toBe("light");
    expect(snowIntensity(85)).toBe("light");
    expect(snowIntensity(73)).toBe("steady");
    expect(snowIntensity(75)).toBe("steady");
    expect(snowIntensity(86)).toBe("steady");
  });
});

describe("weatherLine", () => {
  it("formats the live homepage line", () => {
    expect(weatherLine(28, 73)).toBe("28°F and snowing in Boise");
    expect(weatherLine(30, 0)).toBe("30°F and clear in Boise");
    expect(weatherLine(19, 71)).toBe("19°F and light snow in Boise");
  });

  it("keeps the temperature when the code is unknown", () => {
    expect(weatherLine(30, 200)).toBe("30°F in Boise");
  });
});

describe("isWinterSeason", () => {
  it("is only active in December, America/Boise", () => {
    // December 1, 00:00 in Boise is 07:00 UTC (MST, UTC-7).
    expect(isWinterSeason(new Date("2026-12-01T07:00:00Z"))).toBe(true);
    expect(isWinterSeason(new Date("2026-12-15T12:00:00-07:00"))).toBe(true);
    expect(isWinterSeason(new Date("2026-12-31T23:59:59-07:00"))).toBe(true);

    // Still November 30 in Boise, one minute earlier.
    expect(isWinterSeason(new Date("2026-12-01T06:59:00Z"))).toBe(false);
    // January 1, 00:00 in Boise.
    expect(isWinterSeason(new Date("2027-01-01T07:00:00Z"))).toBe(false);
    expect(isWinterSeason(new Date("2026-06-15T12:00:00-06:00"))).toBe(false);
  });
});

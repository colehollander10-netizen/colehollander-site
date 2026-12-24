import { describe, expect, it } from "vitest";

import {
  RAIN_CODES,
  SNOW_CODES,
  conditionFor,
  isRaining,
  isSnowing,
  rainIntensity,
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

describe("isRaining and rainIntensity", () => {
  it("treats rain, drizzle, and thunderstorm codes as rain", () => {
    for (const code of RAIN_CODES) {
      expect(isRaining(code)).toBe(true);
    }
  });

  it("does not treat clear sky or snow as rain", () => {
    expect(isRaining(0)).toBe(false);
    expect(isRaining(3)).toBe(false);
    expect(isRaining(45)).toBe(false);
    expect(isRaining(71)).toBe(false);
    expect(isRaining(85)).toBe(false);
    expect(rainIntensity(0)).toBeNull();
    expect(rainIntensity(73)).toBeNull();
  });

  it("uses a lighter field for drizzle and slight rain", () => {
    expect(rainIntensity(51)).toBe("light");
    expect(rainIntensity(53)).toBe("light");
    expect(rainIntensity(55)).toBe("light");
    expect(rainIntensity(56)).toBe("light");
    expect(rainIntensity(57)).toBe("light");
    expect(rainIntensity(61)).toBe("light");
    expect(rainIntensity(80)).toBe("light");
    expect(rainIntensity(63)).toBe("steady");
    expect(rainIntensity(65)).toBe("steady");
    expect(rainIntensity(81)).toBe("steady");
    expect(rainIntensity(82)).toBe("steady");
    expect(rainIntensity(95)).toBe("steady");
    expect(rainIntensity(99)).toBe("steady");
  });
});

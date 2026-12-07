const BOISE_LAT = 43.615;
const BOISE_LON = -116.2023;
const BOISE_TIME_ZONE = "America/Boise";

/** How often the homepage may refresh Boise weather, in seconds. */
export const WEATHER_REVALIDATE_SECONDS = 600;

/** WMO weather codes where snow is falling, including snow showers. */
export const SNOW_CODES = [71, 73, 75, 77, 85, 86] as const;

/** Slight snow and slight snow showers get a lighter flake field. */
const LIGHT_SNOW_CODES = new Set([71, 77, 85]);

const SNOW_CODE_SET = new Set<number>(SNOW_CODES);

export type PrecipIntensity = "light" | "steady";
export type SnowIntensity = PrecipIntensity;
export type RainIntensity = PrecipIntensity;

export function isSnowing(code: number): boolean {
  return SNOW_CODE_SET.has(code);
}

export function snowIntensity(code: number): SnowIntensity | null {
  if (!isSnowing(code)) return null;
  return LIGHT_SNOW_CODES.has(code) ? "light" : "steady";
}

/** Rain, drizzle, and thunderstorms. */
export const RAIN_CODES = [
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
] as const;

/** Drizzle and slight rain get a lighter streak field. */
const LIGHT_RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 80]);

const RAIN_CODE_SET = new Set<number>(RAIN_CODES);

export function isRaining(code: number): boolean {
  return RAIN_CODE_SET.has(code);
}

export function rainIntensity(code: number): RainIntensity | null {
  if (!isRaining(code)) return null;
  return LIGHT_RAIN_CODES.has(code) ? "light" : "steady";
}

/** Short, lowercase condition words for the homepage line. */
export function conditionFor(code: number): string | null {
  switch (code) {
    case 0:
    case 1:
      return "clear";
    case 2:
      return "partly cloudy";
    case 3:
      return "cloudy";
    case 45:
    case 48:
      return "foggy";
    case 51:
    case 53:
    case 55:
      return "drizzling";
    case 56:
    case 57:
      return "freezing drizzle";
    case 61:
    case 80:
      return "light rain";
    case 63:
    case 81:
      return "raining";
    case 65:
    case 82:
      return "heavy rain";
    case 66:
    case 67:
      return "freezing rain";
    case 71:
    case 77:
    case 85:
      return "light snow";
    case 73:
    case 86:
      return "snowing";
    case 75:
      return "heavy snow";
    case 95:
    case 96:
    case 99:
      return "stormy";
    default:
      return null;
  }
}

export function weatherLine(temperatureF: number, code: number): string {
  const condition = conditionFor(code);
  return condition
    ? `${temperatureF}°F and ${condition} in Boise`
    : `${temperatureF}°F in Boise`;
}

export type BoiseWeather = {
  temperatureF: number;
  weatherCode: number;
  line: string;
  snowing: boolean;
  raining: boolean;
  snowIntensity: SnowIntensity | null;
  rainIntensity: RainIntensity | null;
};

type OpenMeteoCurrent = {
  current?: {
    temperature_2m?: unknown;
    weather_code?: unknown;
  };
};

/** Live Boise weather from Open-Meteo. Returns null on any failure. */
export async function getBoiseWeather(): Promise<BoiseWeather | null> {
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(BOISE_LAT));
    url.searchParams.set("longitude", String(BOISE_LON));
    url.searchParams.set("current", "temperature_2m,weather_code");
    url.searchParams.set("temperature_unit", "fahrenheit");
    url.searchParams.set("timezone", BOISE_TIME_ZONE);

    const res = await fetch(url, {
      next: { revalidate: WEATHER_REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as OpenMeteoCurrent;
    const temperature = data.current?.temperature_2m;
    const weatherCode = data.current?.weather_code;
    if (typeof temperature !== "number" || typeof weatherCode !== "number") {
      return null;
    }
    if (!Number.isFinite(temperature) || !Number.isFinite(weatherCode)) {
      return null;
    }

    const temperatureF = Math.round(temperature);
    const code = weatherCode;
    return {
      temperatureF,
      weatherCode: code,
      line: weatherLine(temperatureF, code),
      snowing: isSnowing(code),
      raining: isRaining(code),
      snowIntensity: snowIntensity(code),
      rainIntensity: rainIntensity(code),
    };
  } catch {
    return null;
  }
}

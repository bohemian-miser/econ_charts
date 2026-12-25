import data from "@/data/country-size.json";
import { countryName } from "./countries";
import { type Dataset, cell } from "./dataset";

/** One year's population (millions) and GDP (billions of US dollars). */
export const sizes = data as Dataset;
const YEAR = sizes.years[0];

/** Minimums in the units above; 0 for no minimum. */
export interface SizeFilter {
  population: number;
  gdp: number;
}

export const ANY_SIZE: SizeFilter = { population: 0, gdp: 0 };

export const POPULATION_STEPS: [number, string][] = [
  [0, "Any"],
  [1, "1M+"],
  [5, "5M+"],
  [10, "10M+"],
  [25, "25M+"],
  [50, "50M+"],
  [100, "100M+"],
];
export const GDP_STEPS: [number, string][] = [
  [0, "Any"],
  [50, "$50B+"],
  [100, "$100B+"],
  [250, "$250B+"],
  [500, "$500B+"],
  [1000, "$1T+"],
  [2000, "$2T+"],
];

/** Whether there is a figure for every measure the filter uses. */
export const hasSize = (code: string, f: SizeFilter) =>
  (["population", "gdp"] as const).every((key) => !f[key] || cell(sizes, key, code, YEAR) !== null);

/** Countries meeting both minimums, or null when there are none to meet. */
export function eligibleCountries(f: SizeFilter): Set<string> | null {
  if (!f.population && !f.gdp) return null;
  const meets = (code: string, key: keyof SizeFilter) =>
    !f[key] || (cell(sizes, key, code, YEAR) ?? -1) >= f[key];
  return new Set(Object.keys(sizes.series.population).filter((c) => meets(c, "population") && meets(c, "gdp")));
}

/** The filter in words, naming any pinned countries it would have removed; null when it is off. */
export function describeSize(f: SizeFilter, pins: readonly string[]): string | null {
  const label = (steps: [number, string][], v: number) => steps.find(([min]) => min === v)?.[1];
  const parts = [
    f.population && `population ${label(POPULATION_STEPS, f.population)}`,
    f.gdp && `GDP ${label(GDP_STEPS, f.gdp)}`,
  ].filter(Boolean);
  if (!parts.length) return null;
  const passing = eligibleCountries(f);
  const kept = pins.filter((c) => !passing?.has(c)).map(countryName);
  const plus = kept.length ? `, plus ${kept.join(" and ")}` : "";
  return `Only countries with ${parts.join(" and ")} (IMF, ${YEAR})${plus}`;
}

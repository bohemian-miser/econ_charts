import type { Dataset, Source } from "./schema";

export type { Dataset, Source };

export const FIRST_YEAR = 2000;
export const LAST_YEAR = 2026;
export const TIMELINE = Array.from(
  { length: LAST_YEAR - FIRST_YEAR + 1 },
  (_, i) => FIRST_YEAR + i,
);

/** The source's figure, or null if it has none. */
export function cell(d: Dataset, series: string, code: string, year: number): number | null {
  const i = d.years.indexOf(year);
  return i < 0 ? null : (d.series[series]?.[code]?.[i] ?? null);
}

/** Every series for one country and year, or null if any is missing. */
export function complete(
  d: Dataset,
  series: readonly string[],
  code: string,
  year: number,
): number[] | null {
  const out: number[] = [];
  for (const s of series) {
    const v = cell(d, s, code, year);
    if (v === null) return null;
    out.push(v);
  }
  return out;
}

/** Countries with at least one complete year. */
export function countriesIn(d: Dataset, series: readonly string[]): string[] {
  return Object.keys(d.series[series[0]] ?? {}).filter((c) =>
    d.years.some((y) => complete(d, series, c, y)),
  );
}

/** Timeline years in which any country has complete data. */
export function yearsWithData(d: Dataset, series: readonly string[]): number[] {
  const codes = Object.keys(d.series[series[0]] ?? {});
  return TIMELINE.filter((y) => codes.some((c) => complete(d, series, c, y)));
}

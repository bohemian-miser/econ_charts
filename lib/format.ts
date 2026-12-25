const percent = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** −0.04 would otherwise print as "-0.0". */
const unsign = (s: string) => (/^-[0.]+$/.test(s) ? s.slice(1) : s);

export const formatPercent = (v: number) => `${unsign(percent.format(v))}%`;
/** As published, with no rounding beyond what the source files hold. */
export const formatPercentExact = (v: number) =>
  `${unsign(new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 3 }).format(v))}%`;
export const formatPercentTick = (v: number) => `${new Intl.NumberFormat("en-US").format(v)}%`;
export const formatUsd = (v: number) => `${v < 0 ? "−" : ""}$${integer.format(Math.abs(v))}`;
export const formatUsdTick = (v: number) => `${v < 0 ? "−" : ""}$${compact.format(Math.abs(v))}`;

/** One figure per series, in stacking order: "5.1% / 2.9%". */
export const formatEach = (values: readonly number[], format: (v: number) => string) => values.map(format).join(" / ");

/** [2000, 2001, 2002, 2005] → "2000–2002, 2005" */
export function yearRanges(years: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const y of years) {
    const run = runs.at(-1);
    if (run && y === run[1] + 1) run[1] = y;
    else runs.push([y, y]);
  }
  return runs.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}

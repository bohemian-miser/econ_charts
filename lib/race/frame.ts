import { ticks as niceTicks } from "d3-array";
import { type Dataset, complete, countriesIn, yearsWithData } from "../dataset";
import { countryName } from "../countries";
import { PIN_TONES, type Tone } from "./theme";

export interface RaceSettings {
  dataset: Dataset;
  series: readonly string[];
  topN: number;
  pins: readonly [string, string];
  hidden: ReadonlySet<string>;
  /** Countries that may appear; null for all. Pinned countries always may. */
  eligible: ReadonlySet<string> | null;
}

export const canShow = (s: Pick<RaceSettings, "pins" | "hidden" | "eligible">, code: string) =>
  !s.hidden.has(code) && (!s.eligible || s.eligible.has(code) || s.pins.includes(code));

export interface Row {
  code: string;
  name: string;
  tone: Tone;
  /** Vertical position in row heights; fractional while moving. */
  slot: number;
  opacity: number;
  /** Bar lengths, tweened between years. Null when the source has no figure. */
  values: number[] | null;
  /** The source's own figures for `Frame.year`, one per series. Text is always taken from here. */
  actual: number[] | null;
  /** Position among every country with data that year, shown or not. */
  rank: number | null;
  /** Drawn below the dashed line. */
  outside: boolean;
}

export interface Frame {
  /** The nearest year with data. */
  year: number;
  projected: boolean;
  rows: Row[];
  lo: number;
  hi: number;
  ticks: { value: number; opacity: number }[];
  /** Opacity of the "Outside Top N" line. */
  divider: number;
}

/** Space, in rows, between the ranked bars and the pinned ones below them. */
export const DIVIDER_GAP = 0.9;
export const slotCount = (topN: number) => topN + DIVIDER_GAP + 2;

const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);

export interface Standing {
  code: string;
  values: number[];
  total: number;
  rank: number;
}

/** Every country with complete data for the year, highest total first. */
export function standings(d: Dataset, series: readonly string[], year: number): Standing[] {
  return Object.keys(d.series[series[0]] ?? {})
    .flatMap((code) => {
      const values = complete(d, series, code, year);
      return values ? [{ code, values, total: sum(values), rank: 0 }] : [];
    })
    .sort((a, b) => b.total - a.total || a.code.localeCompare(b.code))
    .map((s, i) => ({ ...s, rank: i + 1 }));
}

export function keyframe(s: RaceSettings, year: number): Frame {
  const shown = standings(s.dataset, s.series, year).filter((c) => canShow(s, c.code));
  const toRow = (c: Standing, slot: number, outside: boolean): Row => {
    const pin = s.pins.indexOf(c.code);
    return {
      code: c.code,
      name: countryName(c.code),
      tone: pin < 0 ? "context" : PIN_TONES[pin],
      slot,
      opacity: 1,
      values: c.values,
      actual: c.values,
      rank: c.rank,
      outside,
    };
  };

  const rows = shown.slice(0, s.topN).map((c, i) => toRow(c, i, false));
  let slot = s.topN + DIVIDER_GAP;
  for (const c of shown.slice(s.topN)) if (s.pins.includes(c.code)) rows.push(toRow(c, slot++, true));
  s.pins.forEach((code, i) => {
    if (s.hidden.has(code) || rows.some((r) => r.code === code)) return;
    rows.push({
      code,
      name: countryName(code),
      tone: PIN_TONES[i],
      slot: slot++,
      opacity: 1,
      values: null,
      actual: null,
      rank: null,
      outside: true,
    });
  });

  const values = rows.flatMap((r) => (r.values ? [r.values] : []));
  const hi = Math.max(0, ...values.map((v) => sum(v.filter((x) => x > 0))));
  const lo = Math.min(0, ...values.map((v) => sum(v.filter((x) => x < 0))));
  const top = hi > lo ? hi : 1;
  return {
    year,
    projected: s.dataset.projectedYears.includes(year),
    rows,
    lo,
    hi: top,
    ticks: niceTicks(lo, top, 6).map((value) => ({ value, opacity: 1 })),
    divider: rows.some((r) => r.outside) ? 1 : 0,
  };
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const smooth = (p: number) => p * p * (3 - 2 * p);

/**
 * The picture a fraction `p` of the way from `a` to `b`. Only lengths, positions
 * and opacities are tweened; the year and printed figures switch at the midpoint.
 */
export function blend(a: Frame, b: Frame, p: number): Frame {
  if (p <= 0) return a;
  if (p >= 1) return b;
  const near = p < 0.5 ? a : b;
  const ease = smooth(p);
  const from = new Map(a.rows.map((r) => [r.code, r]));
  const to = new Map(b.rows.map((r) => [r.code, r]));
  const floor = (f: Frame) => Math.max(0, ...f.rows.filter((r) => !r.outside).map((r) => r.slot)) + 1;

  const rows: Row[] = [];
  for (const code of new Set([...from.keys(), ...to.keys()])) {
    const x = from.get(code);
    const y = to.get(code);
    if (x && y) {
      const near = p < 0.5 ? x : y;
      rows.push({
        ...near,
        slot: lerp(x.slot, y.slot, ease),
        opacity: lerp(x.opacity, y.opacity, p),
        values:
          x.values && y.values && x.values.length === y.values.length
            ? x.values.map((v, i) => lerp(v, y.values![i], p))
            : near.values,
      });
    } else {
      // Entering or leaving: slide past the bottom row while growing or shrinking.
      const r = (x ?? y)!;
      const present = x ? 1 - p : p;
      const edge = r.outside ? r.slot : Math.max(r.slot, floor(x ? b : a));
      rows.push({
        ...r,
        slot: lerp(edge, r.slot, smooth(present)),
        opacity: r.opacity * present,
        values: r.values && r.values.map((v) => v * present),
      });
    }
  }

  const ticks = new Map<number, number>();
  for (const t of a.ticks) ticks.set(t.value, t.opacity * (1 - p));
  for (const t of b.ticks) ticks.set(t.value, (ticks.get(t.value) ?? 0) + t.opacity * p);

  // A row with no figure on one side holds its length, so it can be longer than the tweened axis.
  const lengths = rows.flatMap((r) => (r.values ? [r.values] : []));
  return {
    year: near.year,
    projected: near.projected,
    rows,
    lo: Math.min(lerp(a.lo, b.lo, p), ...lengths.map((v) => sum(v.filter((n) => n < 0)))),
    hi: Math.max(lerp(a.hi, b.hi, p), ...lengths.map((v) => sum(v.filter((n) => n > 0)))),
    ticks: [...ticks].map(([value, opacity]) => ({ value, opacity })),
    divider: lerp(a.divider, b.divider, p),
  };
}

export interface Race {
  settings: RaceSettings;
  /** Bars above the line: `topN`, or fewer when filters leave fewer countries. */
  rows: number;
  years: number[];
  /** `position` is an index into `years`; fractions fall between two of them. */
  at(position: number): Frame;
}

export function createRace(settings: RaceSettings): Race {
  const years = yearsWithData(settings.dataset, settings.series);
  const most = Math.max(
    1,
    ...years.map((y) => standings(settings.dataset, settings.series, y).filter((c) => canShow(settings, c.code)).length),
  );
  const rows = Math.min(settings.topN, most);
  const cache = new Map<number, Frame>();
  const key = (i: number) => {
    let f = cache.get(i);
    if (!f) cache.set(i, (f = keyframe({ ...settings, topN: rows }, years[i])));
    return f;
  };
  return {
    settings,
    rows,
    years,
    at(position) {
      const t = Math.min(Math.max(position, 0), years.length - 1);
      const i = Math.floor(t);
      return t === i ? key(i) : blend(key(i), key(i + 1), t - i);
    },
  };
}

/** Countries with data, those with the highest single-year total first. */
export function byPeak(d: Dataset, series: readonly string[]) {
  return countriesIn(d, series)
    .map((code) => {
      let peak: number[] = [];
      let highest = -Infinity;
      let year = 0;
      for (const y of d.years) {
        const v = complete(d, series, code, y);
        if (v && sum(v) > highest) {
          peak = v;
          highest = sum(v);
          year = y;
        }
      }
      return { code, name: countryName(code), peak, highest, year };
    })
    .sort((a, b) => b.highest - a.highest);
}

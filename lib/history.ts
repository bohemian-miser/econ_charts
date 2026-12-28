import { z } from "zod";
import type { Office } from "./office";
import { Source } from "./schema";

const Cells = z.array(z.number().nullable());

/** One view: several series for one country over time. */
export const HistoryView = z
  .object({
    years: z.array(z.number().int()).min(1),
    /** Unit → series key → one cell per year. Liabilities are negative. */
    values: z.record(z.string(), z.record(z.string(), Cells)),
    /** Not every publisher says when a table was last updated. */
    sources: z.array(Source.partial({ lastUpdated: true })).min(1),
  })
  .superRefine((v, ctx) => {
    if (v.years.some((y, i) => i > 0 && y <= v.years[i - 1])) ctx.addIssue({ code: "custom", path: ["years"], message: "must ascend" });
    for (const [unit, series] of Object.entries(v.values))
      for (const [key, cells] of Object.entries(series))
        if (cells.length !== v.years.length)
          ctx.addIssue({ code: "custom", path: ["values", unit, key], message: `has ${cells.length} cells for ${v.years.length} years` });
  });
export type HistoryView = z.infer<typeof HistoryView>;

export const HistoryData = z.record(z.string(), HistoryView);
export type HistoryData = z.infer<typeof HistoryData>;

export interface HistorySeries {
  key: string;
  label: string;
  /** What the group holds, in a few words. */
  detail?: string;
  color: string;
  /** Heading it is listed under beside the chart. */
  group?: string;
}

export interface HistoryUnit {
  key: string;
  label: string;
  format(v: number): string;
  tick(v: number): string;
  /** The same figures adjusted for inflation. */
  real?: HistoryUnit;
  /** How the figures were adjusted. */
  note?: string;
}

export interface HistoryViewSpec {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  form: "stack" | "lines";
  /** Each line can be switched off. */
  choose?: boolean;
  /** For stacks: positive series from the outside in to zero, then negative series from zero outwards. */
  series: HistorySeries[];
  /** Drawn over a stack as a line. */
  total?: HistorySeries;
  /** The first is shown by default. */
  units: [HistoryUnit, ...HistoryUnit[]];
  /** The method or scope changes from this year on. */
  breaks?: { year: number; label: string }[];
  yearLabel(year: number): string;
  notes: string[];
  data: HistoryView;
}

/** One country, or a comparison of several. */
export interface HistoryPlace {
  id: string;
  name: string;
  /** Who governed, for colouring the background. */
  office?: Office;
  report?: { label: string; url: string };
  views: [HistoryViewSpec, ...HistoryViewSpec[]];
}

/** A tab showing the history of one or more countries. */
export interface HistorySpec {
  id: string;
  tab: string;
  places: [HistoryPlace, ...HistoryPlace[]];
}

/** The lowest and highest point any column or line reaches. */
export function extent(view: HistoryViewSpec, unit: string): [number, number] {
  let lo = 0;
  let hi = 0;
  const table = view.data.values[unit];
  view.data.years.forEach((_, i) => {
    const cells = view.series.map((s) => table[s.key][i] ?? 0);
    const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
    if (view.form === "stack") {
      lo = Math.min(lo, sum(cells.filter((v) => v < 0)));
      hi = Math.max(hi, sum(cells.filter((v) => v > 0)));
    } else {
      lo = Math.min(lo, ...cells);
      hi = Math.max(hi, ...cells);
    }
  });
  return [lo, hi];
}

export interface Segment {
  key: string;
  from: number;
  to: number;
}

/** Where each segment of one column starts and ends, measured from zero. */
export function stackAt(view: HistoryViewSpec, unit: string, i: number): Segment[] {
  const cells = view.series.map((s) => ({ key: s.key, v: view.data.values[unit][s.key][i] ?? 0 }));
  const out: Segment[] = [];
  let up = 0;
  for (const { key, v } of cells.filter((c) => c.v > 0).reverse()) out.push({ key, from: up, to: (up += v) });
  let down = 0;
  for (const { key, v } of cells.filter((c) => c.v < 0)) out.push({ key, from: down, to: (down += v) });
  return out;
}

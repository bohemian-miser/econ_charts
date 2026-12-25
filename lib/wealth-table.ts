import { type Dataset, type Source, FIRST_YEAR, LAST_YEAR } from "./dataset";
import { findCountry } from "./countries";

export interface WealthRow {
  code: string;
  year: number;
  median: number;
}

export interface WealthTable {
  rows: WealthRow[];
  /** Rows or cells left out, with the reason. */
  skipped: string[];
  /** The table has no year column or year headings, so the reader must say which year it is. */
  needsYear: boolean;
}

export class TableError extends Error {}

/** Split CSV, TSV or semicolon-separated text, honouring quoted fields. */
export function splitDelimited(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.slice(0, src.search(/\r?\n|$/));
  const delim = firstLine.includes("\t")
    ? "\t"
    : firstLine.includes(";") && !firstLine.includes(",")
      ? ";"
      : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.trim() === "") {
      quoted = true;
      field = "";
    } else if (ch === delim) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") field += ch;
  }
  if (quoted) throw new TableError("A quoted field is never closed.");
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.map((r) => r.map((f) => f.trim())).filter((r) => r.some((f) => f !== ""));
}

const BLANK = /^(|n\/?a\.?|-|–|—|\.\.?|\.\.\.|null)$/i;

/** A dollar figure; null for a blank or N/A cell; undefined when it can't be read. */
export function parseUsd(raw: string): number | null | undefined {
  const s = raw.trim();
  if (BLANK.test(s)) return null;
  const m = s.replace(/^USD\s*/i, "").match(/^([-−(]?)\s*\$?\s*(\d{1,3}(?:[, ]\d{3})+|\d+)(\.\d+)?\s*\)?$/);
  if (!m) return undefined;
  const n = Number(m[2].replace(/[, ]/g, "") + (m[3] ?? ""));
  return m[1] ? -n : n;
}

const COUNTRY = /^(country|market|location|economy|entity|country.*name)s?$/i;
const CODE = /^(iso\s*-?_?(3|code|alpha.?3)?|country.?code|code)$/i;
const YEAR = /^(year|date|period)$/i;
const YEAR_HEADING = /^(?:end[- ])?((?:19|20)\d{2})$/i;

function fromJson(text: string): string[][] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data) || !data.length || data.some((r) => typeof r !== "object" || !r || Array.isArray(r)))
    throw new TableError("JSON must be a list of objects, one per row.");
  const records = data as Record<string, unknown>[];
  const head = [...new Set(records.flatMap((r) => Object.keys(r)))];
  return [head, ...records.map((r) => head.map((h) => (r[h] == null ? "" : String(r[h]))))];
}

/**
 * Read a Global Wealth Report table. Accepts one row per country and year
 * (`country,year,median`), or one row per country with a column per year.
 * Without either, `yearForAll` supplies the year.
 */
export function parseWealthTable(text: string, yearForAll?: number): WealthTable {
  let grid: string[][];
  if (/^\s*[[{]/.test(text)) {
    try {
      grid = fromJson(text);
    } catch (e) {
      throw e instanceof TableError ? e : new TableError("The file is not valid JSON.");
    }
  } else grid = splitDelimited(text);

  // Report tables often carry a title line or two above the headings.
  const headRow = grid.findIndex((r) => r.some((h) => COUNTRY.test(h) || CODE.test(h)));
  if (headRow < 0) throw new TableError('No "Country" or "Market" column heading found.');
  const head = grid[headRow];
  const nameCol = head.findIndex((h) => COUNTRY.test(h));
  const codeCol = head.findIndex((h) => CODE.test(h));
  const yearCol = head.findIndex((h) => YEAR.test(h));
  const yearCols = head.flatMap((h, i) => {
    const m = h.match(YEAR_HEADING);
    return m ? [{ i, year: Number(m[1]) }] : [];
  });
  const medianCols = head.flatMap((h, i) => (/median/i.test(h) ? [i] : []));

  if (!yearCols.length && medianCols.length !== 1)
    throw new TableError(
      medianCols.length
        ? "More than one heading contains “median”; keep only median wealth per adult in USD."
        : "No “median” column and no year headings (2000, 2001, …) found.",
    );

  const out: WealthTable = { rows: [], skipped: [], needsYear: false };
  if (!yearCols.length && yearCol < 0 && yearForAll === undefined) {
    out.needsYear = true;
    return out;
  }

  const seen = new Set<string>();
  const add = (line: number, code: string, label: string, year: number, raw: string) => {
    if (year < FIRST_YEAR || year > LAST_YEAR)
      return out.skipped.push(`Row ${line}: ${label}, ${year} is outside ${FIRST_YEAR}–${LAST_YEAR}`);
    const v = parseUsd(raw);
    if (v === undefined) return out.skipped.push(`Row ${line}: ${label} ${year}, can't read “${raw}”`);
    if (v === null) return;
    const id = `${code}${year}`;
    if (seen.has(id)) return out.skipped.push(`Row ${line}: ${label} ${year} appears twice; kept the first`);
    seen.add(id);
    out.rows.push({ code, year, median: v });
  };

  grid.slice(headRow + 1).forEach((r, n) => {
    const line = headRow + n + 2;
    const label = r[nameCol] || r[codeCol] || "";
    if (!label) return;
    const code = (codeCol >= 0 && r[codeCol] && findCountry(r[codeCol])) || findCountry(label);
    if (!code) return out.skipped.push(`Row ${line}: “${label}” is not a country I recognise`);
    if (yearCols.length) for (const { i, year } of yearCols) add(line, code, label, year, r[i] ?? "");
    else {
      const raw = yearCol >= 0 ? (r[yearCol] ?? "") : String(yearForAll);
      const m = raw.match(YEAR_HEADING);
      if (!m) return out.skipped.push(`Row ${line}: ${label}, can't read year “${raw}”`);
      add(line, code, label, Number(m[1]), r[medianCols[0]] ?? "");
    }
  });
  if (!out.rows.length) throw new TableError(out.skipped[0] ?? "The table has no figures in it.");
  return out;
}

export const MEDIAN = "median";

export function wealthDataset(
  rows: WealthRow[],
  meta: Pick<Dataset, "id" | "label" | "notes"> & { source: Source },
): Dataset {
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  const median: Record<string, (number | null)[]> = {};
  for (const r of rows) (median[r.code] ??= years.map(() => null))[years.indexOf(r.year)] = r.median;
  return {
    id: meta.id,
    label: meta.label,
    years,
    series: { [MEDIAN]: median },
    sources: [{ ...meta.source, years }],
    notes: meta.notes,
    projectedYears: [],
  };
}

/** Add whole years from `extra`. A year in both is taken entirely from `extra`. */
export function mergeYears(base: Dataset, extra: Dataset): Dataset {
  const taken = new Set(extra.years);
  const years = [...new Set([...base.years, ...extra.years])].sort((a, b) => a - b);
  const series: Dataset["series"] = {};
  for (const key of Object.keys(base.series)) {
    series[key] = {};
    const codes = new Set([...Object.keys(base.series[key]), ...Object.keys(extra.series[key] ?? {})]);
    for (const c of codes)
      series[key][c] = years.map((y) => {
        const d = taken.has(y) ? extra : base;
        return d.series[key]?.[c]?.[d.years.indexOf(y)] ?? null;
      });
  }
  const kept = base.sources
    .map((s) => ({ ...s, years: (s.years ?? base.years).filter((y) => !taken.has(y)) }))
    .filter((s) => s.years.length);
  return {
    ...base,
    id: `${base.id}+${extra.id}`,
    label: `${base.label} + ${extra.label}`,
    years,
    series,
    sources: [...kept, ...extra.sources],
    notes: [...base.notes, ...extra.notes],
  };
}

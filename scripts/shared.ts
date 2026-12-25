import { readFileSync, writeFileSync } from "node:fs";
import { Dataset } from "../lib/schema";

export const today = () => new Date().toISOString().slice(0, 10);

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`);
  return (await res.json()) as T;
}

export const readJson = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;

/** Validate, then write one country per line so that diffs stay readable. */
export function saveDataset(path: string, d: Dataset) {
  Dataset.parse(d);
  const series = Object.entries(d.series)
    .map(([key, countries]) => {
      const lines = Object.entries(countries)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([code, cells]) => `      ${JSON.stringify(code)}: ${JSON.stringify(cells)}`);
      return `    ${JSON.stringify(key)}: {\n${lines.join(",\n")}\n    }`;
    })
    .join(",\n");
  const { series: _, ...rest } = d;
  void _;
  const head = JSON.stringify(rest, null, 2).slice(0, -2);
  writeFileSync(path, `${head},\n  "series": {\n${series}\n  }\n}\n`);
  console.log(`${path}: ${d.years[0]}–${d.years.at(-1)}, ${Object.keys(Object.values(d.series)[0]).length} countries`);
}

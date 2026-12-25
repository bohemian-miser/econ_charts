import type { Source } from "../lib/dataset";
import { getJson, today } from "./shared";

const API = "https://www.imf.org/external/datamapper/api/v1";
/** DataMapper codes that differ from the ones in data/countries.json. */
const CODES: Record<string, string> = { UVK: "XKX", WBG: "PSE" };

export type ByCountry = Record<string, Record<string, number | null>>;

/** Fetch IMF DataMapper indicators, each with its source line. */
export async function loadImf(ids: string[]): Promise<{ values: ByCountry; source: Source }[]> {
  const { indicators } = await getJson<{
    indicators: Record<string, { label: string; source: string; "last-modified": string }>;
  }>(`${API}/indicators`);
  return Promise.all(
    ids.map(async (id) => {
      const { values } = await getJson<{ values: Record<string, ByCountry> }>(`${API}/${id}`);
      return {
        values: Object.fromEntries(Object.entries(values[id]).map(([c, v]) => [CODES[c] ?? c, v])),
        source: {
          name: `IMF ${indicators[id].source}, ${indicators[id].label.replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase())}`,
          code: id,
          url: `https://www.imf.org/external/datamapper/${id}@WEO`,
          lastUpdated: indicators[id]["last-modified"].slice(0, 10),
          retrieved: today(),
        },
      };
    }),
  );
}

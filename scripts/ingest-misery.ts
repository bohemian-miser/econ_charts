/** Fetch unemployment and inflation from the IMF DataMapper and the World Bank. */
import { type Dataset, type Source, TIMELINE, LAST_YEAR } from "../lib/dataset";
import { getJson, readJson, saveDataset, today } from "./shared";

type ByYear = Record<string, number | null>;
type ByCountry = Record<string, ByYear>;

const known = new Set(readJson<{ code: string }[]>("data/countries.json").map((c) => c.code));

function toDataset(
  meta: Omit<Dataset, "years" | "series">,
  unemployment: ByCountry,
  inflation: ByCountry,
): Dataset {
  const both = Object.keys(unemployment).filter((c) => known.has(c) && inflation[c]);
  const years = TIMELINE.filter((y) =>
    both.some((c) => unemployment[c][y] != null && inflation[c][y] != null),
  );
  const pick = (from: ByCountry) =>
    Object.fromEntries(both.map((c) => [c, years.map((y) => from[c][y] ?? null)]));
  return { ...meta, years, series: { unemployment: pick(unemployment), inflation: pick(inflation) } };
}

const IMF = "https://www.imf.org/external/datamapper/api/v1";
/** DataMapper codes that differ from the ones in data/countries.json. */
const IMF_CODES: Record<string, string> = { UVK: "XKX", WBG: "PSE" };

async function imf() {
  const { indicators } = await getJson<{
    indicators: Record<string, { label: string; source: string; "last-modified": string }>;
  }>(`${IMF}/indicators`);
  const load = async (id: string) => {
    const { values } = await getJson<{ values: Record<string, ByCountry> }>(`${IMF}/${id}`);
    return Object.fromEntries(Object.entries(values[id]).map(([c, v]) => [IMF_CODES[c] ?? c, v]));
  };
  const source = (id: string): Source => ({
    name: `IMF ${indicators[id].source}, ${indicators[id].label.toLowerCase()}`,
    code: id,
    url: `https://www.imf.org/external/datamapper/${id}@WEO`,
    lastUpdated: indicators[id]["last-modified"].slice(0, 10),
    retrieved: today(),
  });
  const [u, i] = await Promise.all([load("LUR"), load("PCPIPCH")]);
  return toDataset(
    {
      id: "misery-imf",
      label: "IMF",
      sources: [source("LUR"), source("PCPIPCH")],
      notes: [
        `${LAST_YEAR} figures are IMF projections. For some countries the most recent earlier years are IMF staff estimates too.`,
      ],
      projectedYears: [LAST_YEAR],
    },
    u,
    i,
  );
}

interface WbRow {
  countryiso3code: string;
  date: string;
  value: number | null;
}

async function worldBank() {
  const load = async (id: string) => {
    const url = `https://api.worldbank.org/v2/country/all/indicator/${id}?format=json&date=${TIMELINE[0]}:${LAST_YEAR}&per_page=20000`;
    const [page, rows] = await getJson<[{ pages: number; lastupdated: string }, WbRow[]]>(url);
    if (page.pages !== 1) throw new Error(`${id}: expected one page, got ${page.pages}`);
    const out: ByCountry = {};
    for (const r of rows)
      // The API returns about 15 digits; three decimals is more than either series supports.
      (out[r.countryiso3code] ??= {})[r.date] = r.value === null ? null : Math.round(r.value * 1000) / 1000;
    return { values: out, lastUpdated: page.lastupdated };
  };
  const [u, i] = await Promise.all([load("SL.UEM.TOTL.ZS"), load("FP.CPI.TOTL.ZG")]);
  const source = (code: string, title: string, lastUpdated: string): Source => ({
    name: `World Bank World Development Indicators, ${title}`,
    code,
    url: `https://data.worldbank.org/indicator/${code}`,
    lastUpdated,
    retrieved: today(),
  });
  return toDataset(
    {
      id: "misery-worldbank",
      label: "World Bank",
      sources: [
        source("SL.UEM.TOTL.ZS", "unemployment (modelled ILO estimate)", u.lastUpdated),
        source("FP.CPI.TOTL.ZG", "consumer price inflation", i.lastUpdated),
      ],
      notes: [],
      projectedYears: [],
    },
    u.values,
    i.values,
  );
}

const [a, b] = await Promise.all([imf(), worldBank()]);
saveDataset("data/misery-imf.json", a);
saveDataset("data/misery-worldbank.json", b);

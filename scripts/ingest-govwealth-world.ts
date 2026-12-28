/**
 * Build `data/govwealth-world.json`: general government balance sheets for seven countries on one basis.
 *
 * OECD tables label years in different ways, so each country's rows are lined up on one date here:
 *  - Australia: 30 June. Financial figures come from the June quarter. Yearly tables label the year to June 2025 "2024".
 *  - New Zealand: 30 June. GDP is for the year to March, labelled with the year it starts in.
 *  - Japan: 31 December. The OECD's yearly financial table is for the following March, so the December quarter is used.
 *  - The rest: 31 December throughout.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { HistoryData } from "../lib/history";
import { splitDelimited } from "../lib/wealth-table";
import { today } from "./shared";

const API = "https://sdmx.oecd.org/public/rest/v2/data/dataflow";
const NZ_CSV =
  "https://www.stats.govt.nz/assets/Uploads/Government-finance-statistics-general-government/Government-finance-statistics-general-government-Year-ended-June-2026/Download-data/government-finance-statistics-general-government-year-ended-june-2026.csv";
const NO_JSON =
  "https://data.ssb.no/api/pxwebapi/v2/tables/09181/data?lang=en&valueCodes[NACE]=nr24_5&valueCodes[ContentsCode]=KAPN&valueCodes[Tid]=*";
/** The latest year with a full year of US prices. */
const PRICES_OF = 2024;

interface Country {
  code: string;
  /** OECD label minus the year of the balance date. */
  nonFinancialLabel: number;
  gdpLabel: number;
  quarter?: "Q2" | "Q4";
  from: number;
  to: number;
  /** Millions in one unit of money on the chart. */
  scale: number;
  priceTable: "2018" | "1999";
}
const COUNTRIES: Country[] = [
  { code: "AUS", nonFinancialLabel: -1, gdpLabel: -1, quarter: "Q2", from: 1989, to: 2025, scale: 1e3, priceTable: "2018" },
  { code: "NZL", nonFinancialLabel: 0, gdpLabel: -1, from: 2009, to: 2025, scale: 1e3, priceTable: "1999" },
  { code: "GBR", nonFinancialLabel: 0, gdpLabel: 0, from: 1995, to: 2024, scale: 1e3, priceTable: "1999" },
  { code: "USA", nonFinancialLabel: 0, gdpLabel: 0, from: 1970, to: 2025, scale: 1e3, priceTable: "1999" },
  { code: "CAN", nonFinancialLabel: 0, gdpLabel: 0, from: 1990, to: 2025, scale: 1e3, priceTable: "2018" },
  { code: "NOR", nonFinancialLabel: 0, gdpLabel: 0, from: 1995, to: 2025, scale: 1e3, priceTable: "2018" },
  { code: "JPN", nonFinancialLabel: 0, gdpLabel: 0, quarter: "Q4", from: 2005, to: 2024, scale: 1e6, priceTable: "2018" },
];

const round = (v: number, places: number) => Number(v.toFixed(places));
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Set CACHE_DIR to keep downloads, so that a run cut short can pick up where it stopped. */
async function text(url: string, accept?: string) {
  const dir = process.env.CACHE_DIR;
  const file = dir && `${dir}/${createHash("sha256").update(url).digest("hex")}`;
  if (file && existsSync(file)) return readFileSync(file, "utf8");
  const body = await download(url, accept);
  if (file) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, body);
  }
  return body;
}

async function download(url: string, accept = "*/*") {
  for (let attempt = 0; ; attempt++) {
    // Node asks for any language by default, and the OECD server answers that with a 500.
    const res = await fetch(url, { headers: { Accept: accept, "Accept-Language": "en" } });
    if (res.ok && res.status !== 204) return res.text();
    if (attempt === 5) throw new Error(`${res.status} from ${url}`);
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
}

/** The country has to be in the path: the server's cache ignores filters in the query string. */
async function oecd(path: string, code: string) {
  const [head, ...rows] = splitDelimited((await text(`${API}/${path}`, "application/vnd.sdmx.data+csv; version=2")).replace(/^\ufeff/, ""));
  const out = rows.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  if (!out.length || out.some((r) => r.REF_AREA !== code)) throw new Error(`Wrong or no country in ${path}`);
  return out.filter((r) => r.OBS_VALUE !== "" && Number.isFinite(Number(r.OBS_VALUE)));
}

/** key → year → value, refusing two different values for one cell. */
function pivot(rows: Record<string, string>[], key: (r: Record<string, string>) => string, year: (r: Record<string, string>) => number | null) {
  const out = new Map<string, Map<number, number>>();
  for (const r of rows) {
    const y = year(r);
    if (y === null) continue;
    const k = key(r);
    const v = Number(r.OBS_VALUE) * 10 ** (Number(r.UNIT_MULT || 0) - 6);
    if (!out.has(k)) out.set(k, new Map());
    const cells = out.get(k)!;
    if (cells.has(y) && Math.abs(cells.get(y)! - v) > 1e-6) throw new Error(`Two values for ${k} ${y}`);
    cells.set(y, v);
  }
  return (k: string, y: number) => out.get(k)?.get(y);
}

async function newZealand() {
  const rows = splitDelimited(await text(NZ_CSV));
  const get = (ref: string, y: number) => {
    const r = rows.find((x) => x[0] === ref && x[1] === `${y}.06`);
    if (!r) throw new Error(`No Stats NZ ${ref} for ${y}`);
    return Number(r[2]);
  };
  return { total: (y: number) => get("GFSA.SGS02G00Z61Z99", y), land: (y: number) => get("GFSA.SGS02G07Z616141", y) };
}

async function norway() {
  const d = JSON.parse(await text(NO_JSON)) as { value: number[]; dimension: { Tid: { category: { index: Record<string, number> } } } };
  return (y: number) => {
    const v = d.value[d.dimension.Tid.category.index[y]];
    if (!v) throw new Error(`No Statistics Norway figure for ${y}`);
    return v;
  };
}

const KEYS = ["natural", "land", "built", "investments", "loans", "equity", "borrowing", "pensions", "other"] as const;
type Key = (typeof KEYS)[number];

async function country(c: Country, nz: Awaited<ReturnType<typeof newZealand>>, no: Awaited<ReturnType<typeof norway>>) {
  const years = span(c.from, c.to);
  const yearly = (label: number) => (r: Record<string, string>) => Number(r.TIME_PERIOD) - label;
  const table = c.quarter ? "Q" : "A";
  const finRows = await oecd(`OECD.SDD.NAD/DSD_NASEC20@DF_T710R_${table}/1.1/${table}.*.${c.code}.*.S13`, c.code);
  const fin = pivot(
    finRows.filter((r) => r.UNIT_MEASURE === "XDC" && ["T", "_Z"].includes(r.MATURITY)),
    (r) => `${r.ACCOUNTING_ENTRY}.${r.INSTR_ASSET}`,
    (r) => (!c.quarter ? Number(r.TIME_PERIOD) : r.TIME_PERIOD.endsWith(c.quarter) ? Number(r.TIME_PERIOD.slice(0, 4)) : null),
  );
  const non =
    c.code === "NZL" || c.code === "NOR"
      ? null
      : pivot(
          (await oecd(`OECD.SDD.NAD/DSD_NASEC10@DF_TABLE9B/1.1/A.${c.code}.S13`, c.code)).filter((r) => r.UNIT_MEASURE === "XDC" && r.PRICE_BASE === "V"),
          (r) => r.INSTR_ASSET,
          yearly(c.nonFinancialLabel),
        );
  const gdp = pivot(
    (await oecd(`OECD.SDD.NAD/DSD_NAMAIN10@DF_TABLE1_EXPENDITURE/2.0/A.${c.code}.S1.S1.B1GQ`, c.code)).filter(
      (r) => r.TRANSACTION === "B1GQ" && r.PRICE_BASE === "V" && r.UNIT_MEASURE === "XDC" && r.TRANSFORMATION === "N",
    ),
    () => "gdp",
    yearly(c.gdpLabel),
  );
  const priceFlow = c.priceTable === "2018" ? "DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL" : "DSD_PRICES@DF_PRICES_ALL";
  const cpi = pivot(
    (await oecd(`OECD.SDD.TPS/${priceFlow}/1.0/${c.code}.A.N.CPI.IX._T.N._Z`, c.code)).filter(
      (r) =>
        r.MEASURE === "CPI" && r.EXPENDITURE === "_T" && r.UNIT_MEASURE === "IX" && r.METHODOLOGY === "N" && r.ADJUSTMENT === "N" && r.TRANSFORMATION === "_Z",
    ),
    () => "cpi",
    yearly(0),
  );

  const need = (v: number | undefined, what: string) => {
    if (v === undefined) throw new Error(`${c.code}: no ${what}`);
    return v;
  };
  const rows = years.map((y): Record<Key, number | null> => {
    const a = (i: string) => fin(`A.${i}`, y) ?? 0;
    const l = (i: string) => fin(`L.${i}`, y) ?? 0;
    const assets = need(fin("A.F", y), `financial assets ${y}`);
    const owed = need(fin("L.F", y), `liabilities ${y}`);
    const investments = a("F1") + a("F2") + a("F3");
    const borrowing = l("F2") + l("F3") + l("F4");
    let built: number;
    let land: number | null = null;
    let natural: number | null = null;
    if (c.code === "NZL") {
      land = nz.land(y);
      built = nz.total(y) - land;
    } else if (c.code === "NOR") built = no(y);
    else if (c.code === "USA") built = need(non!("N11N", y), `fixed assets ${y}`) + (non!("N12N", y) ?? 0);
    else {
      built = need(non!("N1N", y), `produced assets ${y}`);
      land = need(non!("N211N", y), `land ${y}`);
      natural = need(non!("N2N", y), `non-produced assets ${y}`) - land;
      // These two have no natural resources to speak of: the remainder is contracts and leases.
      if (c.code === "GBR" || c.code === "JPN") {
        built += natural;
        natural = null;
      }
    }
    return {
      natural,
      land,
      built,
      investments,
      equity: a("F5"),
      // Whatever is left of the printed totals, so that the parts add up to them.
      loans: assets - investments - a("F5"),
      borrowing: -borrowing,
      pensions: fin("L.F6", y) ? -l("F6") : null,
      other: -(owed - borrowing - l("F6")),
    };
  });
  const sum = (r: Record<Key, number | null>, keys: readonly Key[]) => keys.reduce((t, k) => t + (r[k] ?? 0), 0);
  const cells: Record<string, (number | null)[]> = Object.fromEntries(KEYS.map((k) => [k, rows.map((r) => r[k])]));
  cells.netWorth = rows.map((r) => sum(r, KEYS));
  cells.alike = rows.map((r) => sum(r, KEYS.filter((k) => !["natural", "land", "pensions"].includes(k))));
  const each = (f: (v: number, y: number) => number | null) =>
    Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, v.map((x, i) => (x === null ? null : f(x, years[i])))]));
  const base = need(cpi("cpi", PRICES_OF), `prices ${PRICES_OF}`);
  return {
    years,
    values: {
      gdp: each((v, y) => round((v / need(gdp("gdp", y), `GDP ${y}`)) * 100, 2)),
      money: each((v) => round(v / c.scale, 3)),
      moneyReal: each((v, y) => {
        const then = cpi("cpi", y);
        return then === undefined ? null : round(((v / c.scale) * base) / then, 3);
      }),
    },
  };
}

async function main() {
  const [nz, no] = await Promise.all([newZealand(), norway()]);
  const retrieved = today();
  const page = (id: string, agency = "OECD.SDD.NAD") => `https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=${encodeURIComponent(id)}&df[ag]=${agency}`;
  const source = (name: string, code: string, url: string, lastUpdated?: string) => ({ name, code, url, lastUpdated, retrieved });
  const finance = source("OECD financial balance sheets", "Table 710, general government", page("DSD_NASEC20@DF_T710R_A"));
  const assets = source("OECD balance sheets for non-financial assets", "Table 9B, general government", page("DSD_NASEC10@DF_TABLE9B"));
  const economy = source("OECD annual GDP", "current prices", page("DSD_NAMAIN10@DF_TABLE1_EXPENDITURE"));
  const prices = (newer: boolean) =>
    source("OECD consumer price indices", "all items, yearly average", page(newer ? "DSD_PRICES_COICOP2018@DF_PRICES_C2018_ALL" : "DSD_PRICES@DF_PRICES_ALL", "OECD.SDD.TPS"));
  const statsNz = source("Stats NZ government finance statistics", "general government balance sheet, year ended June 2026", NZ_CSV);
  const statsNo = source("Statistics Norway", "table 09181, fixed assets", "https://www.ssb.no/en/statbank/table/09181", "26 November 2026");

  const data: HistoryData = {};
  // One at a time: the OECD limits how often it can be asked.
  for (const c of COUNTRIES) {
    const own = c.code === "NZL" ? statsNz : c.code === "NOR" ? statsNo : assets;
    data[c.code] = { ...(await country(c, nz, no)), sources: [finance, own, economy, prices(c.priceTable === "2018")] };
    const last = data[c.code].years.length - 1;
    console.log(c.code, `${c.from}–${c.to}`, "net worth", data[c.code].values.money.netWorth[last], `${data[c.code].values.gdp.netWorth[last]}%`, "alike", `${data[c.code].values.gdp.alike[last]}%`);
  }

  const years = span(1990, 2025);
  const line = (code: string, key: string) => years.map((y) => data[code].values.gdp[key][data[code].years.indexOf(y)] ?? null);
  const all = [finance, assets, statsNz, statsNo, economy];
  data.alike = { years, values: { gdp: Object.fromEntries(COUNTRIES.map((c) => [c.code, line(c.code, "alike")])) }, sources: all };
  const full = COUNTRIES.filter((c) => !["USA", "NOR"].includes(c.code));
  data.published = { years, values: { gdp: Object.fromEntries(full.map((c) => [c.code, line(c.code, "netWorth")])) }, sources: all.filter((s) => s !== statsNo) };

  const json = JSON.stringify(HistoryData.parse(data), null, 1).replace(
    /\[\s+((?:-?[\d.]+|null)(?:,\s+(?:-?[\d.]+|null))*)\s+\]/g,
    (_, cells: string) => `[${cells.replace(/\s+/g, " ")}]`,
  );
  writeFileSync("data/govwealth-world.json", `${json}\n`);
}
await main();

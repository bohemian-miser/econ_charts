/**
 * Build `data/govwealth.json` from the tables in `data/sources/`, plus nominal GDP from the RBA.
 *
 * The tables were read out of budget papers; every row carries the PDF page and address it came from.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { HistoryData } from "../lib/history";
import { splitDelimited } from "../lib/wealth-table";
import { today } from "./shared";

const GDP_CSV = "https://www.rba.gov.au/statistics/tables/csv/h1-data.csv";
const CPI_CSV = "https://www.rba.gov.au/statistics/tables/csv/g1-data.csv";
/** Inflation-adjusted figures are in dollars of this June. */
const PRICES_OF = 2026;
const ARCHIVE = "https://archive.budget.gov.au/";
const RETRIEVED = "2026-12-28";

const table = (name: string) => {
  const [head, ...rows] = splitDelimited(readFileSync(`data/sources/${name}.csv`, "utf8"));
  return rows.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};
const num = (s: string) => (s === "" ? null : Number(s));
const round = (v: number, places: number) => Number(v.toFixed(places));

/** Nominal GDP for years ended June, A$ million: the sum of four seasonally adjusted quarters. */
async function nominalGdp() {
  const res = await fetch(GDP_CSV);
  if (!res.ok) throw new Error(`${res.status} from ${GDP_CSV}`);
  const rows = splitDelimited((await res.text()).replace(/^\ufeff/, ""));
  const column = rows.find((r) => r[0] === "Title")!.indexOf("Nominal GDP");
  const updated = rows.find((r) => r[0] === "Publication date")![column];
  const years = new Map<number, number[]>();
  for (const r of rows) {
    const d = r[0].match(/^\d\d\/(\d\d)\/(\d{4})$/);
    if (!d || !r[column]) continue;
    const year = Number(d[2]) + (Number(d[1]) > 6 ? 1 : 0);
    years.set(year, [...(years.get(year) ?? []), Number(r[column])]);
  }
  const total = (year: number) => {
    const q = years.get(year);
    if (q?.length !== 4) throw new Error(`GDP for ${year} has ${q?.length ?? 0} quarters`);
    return q.reduce((a, b) => a + b, 0);
  };
  return { total, updated };
}

/** Consumer prices in each June quarter, from 1922. */
async function juneCpi() {
  const res = await fetch(CPI_CSV);
  if (!res.ok) throw new Error(`${res.status} from ${CPI_CSV}`);
  const rows = splitDelimited((await res.text()).replace(/^\ufeff/, ""));
  const column = rows.find((r) => r[0] === "Series ID")!.indexOf("GCPIAG");
  const updated = rows.find((r) => r[0] === "Publication date")![column];
  const index = new Map(rows.filter((r) => /^30\/06\/\d{4}$/.test(r[0]) && r[column]).map((r) => [Number(r[0].slice(6)), Number(r[column])]));
  const base = index.get(PRICES_OF);
  if (!base) throw new Error(`No June ${PRICES_OF} CPI`);
  /** Money of `year` in dollars of June `PRICES_OF`, or null where there is no index. */
  const adjust = (v: number | null, year: number) => {
    const then = index.get(year);
    return v === null || then === undefined ? null : round((v * base) / then, 3);
  };
  const table = (years: number[], values: Record<string, (number | null)[]>, scale = 1) =>
    Object.fromEntries(Object.entries(values).map(([k, cells]) => [k, cells.map((v, i) => adjust(v === null ? null : v * scale, years[i]))]));
  return { table, updated };
}

const ASSETS = ["investments", "loans", "equity", "property", "equipment"];
const LIABILITIES = ["borrowing", "super", "other"];

function group(section: string, item: string): string {
  if (section === "liabilities") {
    if (/^superannuation/i.test(item)) return "super";
    return /^(deposits held|advances received|government securities|loans|other borrowing|lease liabilities)$/i.test(item) ? "borrowing" : "other";
  }
  if (section === "non-financial assets") return /^(land|buildings)/i.test(item) ? "property" : "equipment";
  if (/^(cash|investments, loans)/i.test(item)) return "investments";
  if (/^(advances paid|other receivables|other non-equity)/i.test(item)) return "loans";
  if (/^(equity|investments [-–—] shares|investments in other public)/i.test(item)) return "equity";
  throw new Error(`No group for ${section}: ${item}`);
}

async function main() {
  const [gdp, cpi] = await Promise.all([nominalGdp(), juneCpi()]);

  // From 2001, because the 2000 table doesn't separate buildings from equipment.
  const lines = table("fbo-balance-sheets").filter((r) => Number(r["Year ended 30 June"]) >= 2001);
  const balanceYears = [...new Set(lines.map((r) => Number(r["Year ended 30 June"])))];
  const keys = [...ASSETS, ...LIABILITIES];
  const balance = Object.fromEntries(keys.map((k) => [k, balanceYears.map(() => 0)]));
  const netWorth = balanceYears.map(() => 0);
  for (const r of lines) {
    const i = balanceYears.indexOf(Number(r["Year ended 30 June"]));
    const v = Number(r["A$ million"]);
    if (r.Section !== "summary") balance[group(r.Section, r.Item)][i] += r.Section === "liabilities" ? -v : v;
    else if (/^net worth$/i.test(r.Item)) netWorth[i] = v;
  }
  const everything = { ...balance, netWorth };
  const perGdp = Object.fromEntries(
    Object.entries(everything).map(([k, v]) => [k, v.map((x, i) => round((x / gdp.total(balanceYears[i])) * 100, 2))]),
  );
  const billions = Object.fromEntries(Object.entries(everything).map(([k, v]) => [k, v.map((x) => round(x / 1000, 3))]));

  const levels = table("net-worth-by-level");
  const level = (unit: string) =>
    Object.fromEntries(
      [
        ["all", "All governments"],
        ["statesCouncils", "States and councils"],
        ["states", "States"],
        ["commonwealth", "Commonwealth"],
      ].map(([key, name]) => [key, levels.map((r) => num(r[`${name} ${unit}`]))]),
    );

  const debt = table("securities-share-of-gdp");
  const split = (r: Record<string, string>, who: "Commonwealth" | "States", of: number) => {
    // The later source has one total, nearly all of it the Commonwealth's own.
    if (r["Commonwealth A$m"] === "") return who === "Commonwealth" ? of : null;
    return (of * Number(r[`${who} A$m`])) / Number(r["Total A$m"]);
  };
  const debtView = (column: string, scale: number, places: number) =>
    Object.fromEntries(
      (["Commonwealth", "States"] as const).map((who) => [
        who.toLowerCase(),
        debt.map((r) => {
          const v = split(r, who, Number(r[column]));
          return v === null ? null : round(v / scale, places);
        }),
      ]),
    );

  const purpose = table("debt-by-purpose");
  const works = table("capital-works");
  const worksYears = [...new Set(works.map((r) => Number(r["Spent to 30 June"])))];
  const groups: Record<string, string> = {
    post: "Post Office",
    defence: "Defence",
    homes: "War Service Homes",
    snowy: "Snowy Mountains scheme",
    railways: "Railways",
    territories: "Territories and Canberra",
    aviation: "Civil aviation",
    rest: "Everything else",
  };
  const spent = (name: string | null, year: number) =>
    works.filter((r) => Number(r["Spent to 30 June"]) === year && (name === null || r.Group === name)).reduce((t, r) => t + Number(r["A£"]), 0);
  const worksView = (f: (v: number, year: number) => number) =>
    Object.fromEntries(Object.entries(groups).map(([k, name]) => [k, worksYears.map((y) => f(spent(name, y), y))]));

  const source = (name: string, code: string, path: string, lastUpdated: string, years?: number[]) => ({
    name,
    code,
    url: path.startsWith("http") ? path : ARCHIVE + path,
    lastUpdated,
    retrieved: RETRIEVED,
    ...(years && { years }),
  });
  const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  const prices = { ...source("RBA statistical table G1", "GCPIAG, June quarter", CPI_CSV, cpi.updated), retrieved: today() };
  const levelYears = levels.map((r) => Number(r["Year ended 30 June"]));
  const levelDollars = level("A$b");
  const debtYears = debt.map((r) => Number(r["Year ended 30 June"]));
  const debtDollars = debtView("Total A$m", 1000, 3);
  const purposeYears = purpose.map((r) => Number(r["Year ended 30 June"]));
  const purposePounds = {
    war: purpose.map((r) => round(Number(r["War A£"]) / 1e6, 3)),
    works: purpose.map((r) => round(Number(r["Works and other A£"]) / 1e6, 3)),
  };

  const data = HistoryData.parse({
    balance: {
      years: balanceYears,
      values: { dollars: billions, dollarsReal: cpi.table(balanceYears, billions), gdp: perGdp },
      sources: [
        source("Final Budget Outcomes, 2000-01 to 2025-26", "general government sector balance sheet, outcome column", ARCHIVE, "September 2026"),
        { ...source("RBA statistical table H1", "GGDPECCPGDP", GDP_CSV, gdp.updated), retrieved: today() },
        prices,
      ],
    },
    levels: {
      years: levelYears,
      values: { gdp: level("% GDP"), dollars: levelDollars, dollarsReal: cpi.table(levelYears, levelDollars) },
      sources: [
        source("Budget Paper No. 3, 2010-11 to 2025-26", "net worth by level of government", "2025-26/bp3/download/bp3_16_appendix_c_online.pdf", "March 2025"),
        prices,
      ],
    },
    debt: {
      years: debtYears,
      values: { gdp: debtView("Total % GDP", 1, 2), dollars: debtDollars, dollarsReal: cpi.table(debtYears, debtDollars) },
      sources: [
        source("RBA Occasional Paper No. 8", "Table 2.19", "https://www.rba.gov.au/statistics/xls/op8/2-19.xls", "31 May 1996", span(1950, 1995)),
        source("Final Budget Outcome 2025-26", "Table B.5", "2025-26/fbo/download/00_fbo_2025-26.pdf", "September 2026", span(1996, 2026)),
        prices,
      ],
    },
    purpose: {
      years: purposeYears,
      // One pound became two dollars; millions become billions.
      values: { pounds: purposePounds, poundsReal: cpi.table(purposeYears, purposePounds, 2 / 1000) },
      sources: [
        source("Budget Papers 1933-34", "p. 104", "1933-34/Budget_1933-34.pdf", "1933", span(1912, 1931)),
        source("Budget Papers 1961-62", "Table 19, p. 89", "1961-62/downloads/Budget_1961-62.pdf", "1961", span(1932, 1961)),
        prices,
      ],
    },
    works: {
      years: worksYears,
      values: {
        share: worksView((v, y) => round((v / spent(null, y)) * 100, 2)),
        pounds: worksView((v) => round(v / 1e6, 3)),
      },
      sources: [
        source("Budget Papers 1914-15", "pp. 48-51", "1914-15/Budget_1914-15.pdf", "1914", [1914]),
        source("Budget Papers 1921-22", "pp. 72-75", "1921-22/Budget_1921-22.pdf", "1921", [1921]),
        source("Budget Papers 1939-40", "pp. 70-74", "1939-40/Budget_1939-40_revised.pdf", "1939", [1939]),
        source("Budget Papers 1946-47", "pp. 84-89", "1946-47/Budget_1946-47.pdf", "1946", [1946]),
        source("Budget Papers 1962-63", "Table 35, pp. 131-137", "1962-63/downloads/Budget_1962-63.pdf", "1962", [1962]),
      ],
    },
  });
  // One series per line, so that diffs stay readable.
  const json = JSON.stringify(data, null, 1).replace(/\[\s+((?:-?[\d.]+|null)(?:,\s+(?:-?[\d.]+|null))*)\s+\]/g, (_, cells: string) => `[${cells.replace(/\s+/g, " ")}]`);
  writeFileSync("data/govwealth.json", `${json}\n`);
  for (const [k, v] of Object.entries(data)) console.log(k, `${v.years[0]}–${v.years.at(-1)}`, Object.keys(v.values).join(", "));
}
await main();

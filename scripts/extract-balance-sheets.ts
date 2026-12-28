/**
 * Read the general government balance sheet out of every Final Budget Outcome, 1999-00 on.
 *
 *   npx tsx scripts/extract-balance-sheets.ts <folder for the PDFs>
 *
 * Downloads any PDF that isn't in the folder yet. Needs `pdftotext`. Writes `data/sources/fbo-balance-sheets.csv`, one
 * row per printed line, and stops if a table's lines don't add up to its printed totals.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ARCHIVE = "https://archive.budget.gov.au/";
const OUT = "data/sources/fbo-balance-sheets.csv";

/** Year ended 30 June → path in the archive. */
const PDFS: Record<number, string> = {
  2000: "1999-00/fbo/fbo_1999-00.pdf",
  2001: "2000-01/fbo/fbo.pdf",
  2002: "2001-02/final_outcome/fbo.pdf",
  2003: "2002-03/fbo/fbo.pdf",
  2004: "2003-04/fbo/FBO_2003_04.pdf",
  2005: "2004-05/fbo/fbo_2004-05.pdf",
  2006: "2005-06/fbo/fbo.pdf",
  2007: "2006-07/fbo/FBO_2006-07.pdf",
  2008: "2007-08/fbo/FBO_2007_08.pdf",
  2009: "2008-09/fbo/2008_09_FBO.pdf",
  2010: "2009-10/fbo/2009_10_FBO.pdf",
  2011: "2010-11/fbo/fbo_2010-11_consolidated.pdf",
  2012: "2011-12/fbo/FBO_2011-12_Consolidated.pdf",
  2013: "2012-13/fbo/2012-13_FBO_Consolidated.pdf",
  2014: "2013-14/fbo/FBO_Consolidated.pdf",
  2015: "2014-15/fbo/FBO-2014-15-Consolidated.pdf",
  2016: "2015-16/fbo/FBO-2015-16-Consolidated.pdf.pdf",
  2017: "2016-17/fbo/FBO-2016-17.pdf",
  2018: "2017-18/fbo/FBO_2017-18_Combined.pdf",
  2019: "2018-19/fbo/FBO_2018-19_web.pdf",
  2020: "2019-20/fbo/download/FBO-2019-20.pdf",
  2021: "2020-21/fbo/download/fbo_2020-21.pdf",
  2022: "2021-22/fbo/download/fbo_2021-22.pdf",
  2023: "2022-23-october/fbo/download/fbo-2022-23.pdf",
  2024: "2023-24/fbo/download/00_fbo_2023-24.pdf",
  2025: "2024-25/fbo/download/00_fbo_2024-25.pdf",
  2026: "2025-26/fbo/download/00_fbo_2025-26.pdf",
};

/** The 2000, 2002 and 2003 PDFs use fonts whose character codes sit 29 below ASCII. */
const unshift = (s: string) =>
  s.replace(/[\x03-\x09\x0b\x0e-\x1f!-a]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 29));

interface Row {
  section: "financial assets" | "non-financial assets" | "liabilities" | "summary";
  item: string;
  value: number;
  page: number;
}

const amount = (s: string) => (/^[-–]$|^\.\.$/.test(s) ? 0 : Number(s.replace(/[–−]/, "-").replaceAll(",", "")));
const NUMBER = /^(?:[-–−]?\d{1,3}(?:,\d{3})*|[-–]|\.\.)$/;
const TITLE = /^\s*Table [\d.]+:\s+(?:Australian Government )?general government sector balance sheet/i;

function read(year: number, text: string): Row[] {
  const pages = text.split("\f").map((p) => (TITLE_SHIFTED.test(unshift(p)) ? unshift(p) : p));
  const first = pages.findIndex((p) => p.split("\n").some((l) => TITLE.test(l) && !/\.{4}|\s\d+\s*$/.test(l)) && /Superannuation|Total financial assets/i.test(p) && /Land/.test(p));
  if (first < 0) throw new Error(`${year}: no balance sheet found`);

  const rows: Row[] = [];
  let section: Row["section"] | null = null;
  let columns = 0;
  let label = "";
  for (let page = first; page <= first + 1; page++) {
    const lines = pages[page].split("\n");
    for (const line of lines.slice(Math.max(0, lines.findIndex((l) => TITLE.test(l))))) {
      const parts = line.trim().split(/\s{2,}|\s(?=[-–−]?\d{1,3}(?:,\d{3})+(?:\s|$))/).filter(Boolean);
      const figures: string[] = [];
      while (parts.length && NUMBER.test(parts.at(-1)!)) figures.unshift(parts.pop()!);
      const text = parts.join(" ").replace(/\s+/g, " ").trim();
      if (/^(GFS )?assets$/i.test(text)) section = null;
      if (/^financial assets$/i.test(text)) section = "financial assets";
      else if (/^non-financial assets( \d+)?$/i.test(text)) section = "non-financial assets";
      else if (/^(GFS )?liabilities$/i.test(text)) section = "liabilities";
      if (!section) continue;
      if (!figures.length || !text) {
        label = figures.length ? "" : text;
        continue;
      }
      // The first line of the table shows how many columns of figures there are; a note number may come before them.
      if (!columns) columns = figures.length >= 3 && Math.abs(amount(figures.at(-1)!) - (amount(figures.at(-2)!) - amount(figures.at(-3)!))) <= 2 ? 3 : year === 2000 ? 1 : 2;
      const cells = figures.slice(-columns);
      if (cells.length < columns) continue;
      const item = (/^[a-z]/.test(text) ? `${label} ${text}` : text)
        .replace(/\s*\d*(\([a-z]\))+/g, "")
        .replace(/(\s+[a-f])+$/, "")
        .replace(/\s+\d+$/, "")
        .trim();
      const summary = /^(total|net) /i.test(item);
      rows.push({ section: summary ? "summary" : section, item, value: amount(cells[Math.min(1, columns - 1)]), page: page + 1 });
      if (/^net debt/i.test(item)) return rows;
    }
  }
  throw new Error(`${year}: the table has no net debt line`);
}
const TITLE_SHIFTED = /general government sector balance sheet/i;

function check(year: number, rows: Row[]) {
  const printed = (re: RegExp) => {
    const row = rows.find((r) => r.section === "summary" && re.test(r.item));
    if (!row) throw new Error(`${year}: no line matching ${re}`);
    return row.value;
  };
  const sum = (s: Row["section"]) => rows.filter((r) => r.section === s).reduce((t, r) => t + r.value, 0);
  const pairs: [string, number, number][] = [
    ["financial assets", sum("financial assets"), printed(/^total financial assets/i)],
    ["non-financial assets", sum("non-financial assets"), printed(/^total non-financial assets/i)],
    ["liabilities", sum("liabilities"), printed(/^total (GFS )?liabilities/i)],
    ["net worth", printed(/^total (GFS )?assets/i) - printed(/^total (GFS )?liabilities/i), printed(/^net worth/i)],
  ];
  // The tables are rounded to the nearest $1 million line by line.
  for (const [what, a, b] of pairs) if (Math.abs(a - b) > 6) throw new Error(`${year}: ${what} lines give ${a}, printed ${b}`);
}

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: extract-balance-sheets.ts <folder for the PDFs>");
  mkdirSync(dir, { recursive: true });
  const out = ["Year ended 30 June,Section,Item,A$ million,PDF page,URL"];
  for (const [y, path] of Object.entries(PDFS)) {
    const year = Number(y);
    const file = join(dir, `${year}.pdf`);
    if (!existsSync(file)) {
      const res = await fetch(ARCHIVE + path);
      if (!res.ok) throw new Error(`${res.status} from ${ARCHIVE + path}`);
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    const rows = read(year, execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }));
    check(year, rows);
    for (const r of rows) out.push([year, r.section, /,/.test(r.item) ? `"${r.item}"` : r.item, r.value, r.page, ARCHIVE + path].join(","));
    console.log(year, `${rows.length} lines, page ${rows[0].page}, net worth ${rows.find((r) => /^net worth/i.test(r.item))!.value}`);
  }
  writeFileSync(OUT, out.join("\n") + "\n");
}
await main();

/**
 * Extract Table 2-2 (wealth estimates by market, one table per year) from the
 * Global Wealth Databook 2023 PDF into data/sources/ubs-databook-2023.csv.
 *
 *   npx tsx scripts/extract-databook.ts path/to/databook.pdf [out.csv]
 *
 * Needs pdftotext (poppler-utils).
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const [pdf, out = "data/sources/ubs-databook-2023.csv"] = process.argv.slice(2);
if (!pdf) throw new Error("Usage: tsx scripts/extract-databook.ts <databook.pdf> [out.csv]");

const lines = execFileSync("pdftotext", ["-layout", pdf, "-"], {
  encoding: "utf8",
  maxBuffer: 1 << 28,
}).split("\n");

const METHOD = "Original data|Original Update|Regression Update|Regression";
// Adults, share of adults, total wealth, share of wealth, then five USD-per-adult
// columns: wealth, financial, non-financial, debt, median.
const ROW = new RegExp(`^\\s*(.*?)\\s+((?:-?[\\d,]+(?:\\.\\d+)?\\s+){8}-?[\\d,]+)(?:\\s+(${METHOD}))?\\s*$`);
const REGIONS = new Set(["Africa", "Asia-Pacific", "China", "Europe", "India", "Latin America", "North America", "World"]);

const neighbour = (i: number, step: -1 | 1) => {
  for (let j = i + step; Math.abs(j - i) <= 2; j += step) {
    const t = lines[j]?.trim();
    if (t) return t;
  }
  return "";
};

let year = 0;
let inTable = false;
const rows: [string, number, number, string][] = [];

lines.forEach((line, i) => {
  if (/Table 2-2: Wealth estimates by market/.test(line)) {
    inTable = true;
    // Only the first page of each year sets the year: in the first edition of the
    // PDF one continuation page of the 2015 table is headed "end-2022".
    if (!/continued/.test(line)) year = Number(line.match(/end-(\d{4})/)![1]);
    return;
  }
  if (/Table 2-3: Components/.test(line)) inTable = false;
  const m = inTable && line.match(ROW);
  if (!m) return;
  let name = m[1].trim();
  let method = m[3];
  if (!method) {
    // Either a region total, which has no method, or a method wrapped over two lines.
    const wrapped = `${neighbour(i, -1)} ${neighbour(i, 1)}`;
    if (new RegExp(`^(${METHOD})$`).test(wrapped)) method = wrapped;
    else if (REGIONS.has(name)) return;
    else throw new Error(`Line ${i + 1}: no estimation method for "${line.trim()}"`);
  }
  if (!name) name = `${neighbour(i, -1)} ${neighbour(i, 1)}`;
  rows.push([name, year, Number(m[2].trim().split(/\s+/).at(-1)!.replace(/,/g, "")), method]);
});

const perYear = new Map<number, number>();
for (const [, y] of rows) perYear.set(y, (perYear.get(y) ?? 0) + 1);
console.log([...perYear].map(([y, n]) => `${y}: ${n}`).join(", "));

const quote = (s: string) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
writeFileSync(
  out,
  `Market,Year,Median wealth per adult (USD),Estimation method\n${rows
    .map(([n, y, v, method]) => `${quote(n)},${y},${v},${method}`)
    .join("\n")}\n`,
);
console.log(`${out}: ${rows.length} rows`);

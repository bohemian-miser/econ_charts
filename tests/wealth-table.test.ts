import { describe, expect, it } from "vitest";
import { mergeYears, parseUsd, parseWealthTable, wealthDataset } from "@/lib/wealth-table";

describe("parseWealthTable", () => {
  it("reads one row per country and year", () => {
    const t = parseWealthTable('Market,Year,Median wealth per adult (USD)\nAustralia,2023,"261,805"\nHong Kong SAR,end-2023,$206859\n');
    expect(t.rows).toEqual([
      { code: "AUS", year: 2023, median: 261805 },
      { code: "HKG", year: 2023, median: 206859 },
    ]);
  });

  it("reads one column per year, below a title line", () => {
    const t = parseWealthTable("Median wealth per adult\nCountry\t2023\t2024\nTürkiye\t10\tn/a\n".replace("adult\n", "adult\t\n"));
    expect(t.rows).toEqual([{ code: "TUR", year: 2023, median: 10 }]);
  });

  it("asks for a year when the table has none", () => {
    const text = "Location,Median wealth\nBelgium,277166\n";
    expect(parseWealthTable(text).needsYear).toBe(true);
    expect(parseWealthTable(text, 2025).rows).toEqual([{ code: "BEL", year: 2025, median: 277166 }]);
  });

  it("reads JSON rows", () => {
    expect(parseWealthTable('[{"country":"USA","year":2024,"median":5}]').rows).toEqual([{ code: "USA", year: 2024, median: 5 }]);
  });

  it("reports what it can't use instead of guessing", () => {
    const t = parseWealthTable("Country,Year,Median\nAtlantis,2023,5\nFrance,2023,12k\nFrance,1999,5\nSpain,2023,7\nSpain,2023,8\n");
    expect(t.rows).toEqual([{ code: "ESP", year: 2023, median: 7 }]);
    expect(t.skipped).toHaveLength(4);
  });

  it("rejects files without the needed columns", () => {
    expect(() => parseWealthTable("a,b\n1,2")).toThrow(/Country/);
    expect(() => parseWealthTable("Country,Mean wealth\nFrance,2")).toThrow(/median/);
  });
});

it("parses money strictly", () => {
  expect(parseUsd("USD 1,234")).toBe(1234);
  expect(parseUsd("-50")).toBe(-50);
  expect(parseUsd("–")).toBeNull();
  expect(parseUsd("1,23")).toBeUndefined();
});

it("merges whole years and tracks which source each came from", () => {
  const make = (id: string, rows: [string, number, number][]) =>
    wealthDataset(
      rows.map(([code, year, median]) => ({ code, year, median })),
      { id, label: id, notes: [], source: { name: id, code: "x", url: null, lastUpdated: "x", retrieved: "2026-01-01" } },
    );
  const m = mergeYears(make("base", [["AUS", 2021, 1], ["AUS", 2022, 2], ["USA", 2022, 3]]), make("up", [["AUS", 2022, 9], ["AUS", 2025, 5]]));
  expect(m.years).toEqual([2021, 2022, 2025]);
  expect(m.series.median).toEqual({ AUS: [1, 9, 5], USA: [null, null, null] });
  expect(m.sources.map((s) => s.years)).toEqual([[2021], [2022, 2025]]);
});

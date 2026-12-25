import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { charts } from "@/charts";
import { cell, yearsWithData } from "@/lib/dataset";
import { splitDelimited } from "@/lib/wealth-table";
import { Dataset } from "@/lib/schema";
import wealth from "@/data/wealth-ubs.json";
import imf from "@/data/misery-imf.json";

describe("data files", () => {
  for (const c of charts)
    for (const d of c.datasets)
      it(`${d.id} matches the schema and has every series`, () => {
        Dataset.parse(d);
        for (const s of c.series) expect(d.series).toHaveProperty(s.key);
        expect(yearsWithData(d, c.series.map((s) => s.key))).toEqual(d.years);
      });

  it("wealth JSON holds exactly the figures in the extracted CSV", () => {
    const rows = splitDelimited(readFileSync("data/sources/ubs-databook-2023.csv", "utf8")).slice(1);
    const cells = Object.values(wealth.series.median).flat().filter((v) => v !== null);
    expect(cells.length).toBe(rows.length);
    const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
    expect(sum(cells)).toBe(sum(rows.map((r) => Number(r[2]))));
  });

  it("matches figures read from the databook by eye", () => {
    const d = wealth as Dataset;
    expect(cell(d, "median", "AUS", 2000)).toBe(55537);
    expect(cell(d, "median", "BEL", 2000)).toBe(77323);
    expect(cell(d, "median", "ESP", 2022)).toBe(107507);
    expect(cell(d, "median", "KAZ", 2010)).toBe(3032);
    expect(cell(d, "median", "VCT", 2000)).toBe(1345);
    expect(cell(d, "median", "AUS", 2025)).toBeNull();
  });

  it("keeps gaps in the IMF series as null", () => {
    const d = imf as Dataset;
    expect(cell(d, "inflation", "ARG", 2015)).toBeNull();
    expect(cell(d, "unemployment", "IND", 2005)).toBeNull();
  });
});

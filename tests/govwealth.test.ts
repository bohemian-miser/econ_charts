import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { govWealth } from "@/charts/govwealth";
import { HistoryData, extent, stackAt } from "@/lib/history";
import { splitDelimited } from "@/lib/wealth-table";
import raw from "@/data/govwealth.json";

const view = (id: string) => govWealth.places[0].views.find((v) => v.id === id)!;
const at = (id: string, unit: string, series: string, year: number) => {
  const { years, values } = view(id).data;
  return values[unit][series][years.indexOf(year)];
};
const csv = (name: string) => splitDelimited(readFileSync(`data/sources/${name}.csv`, "utf8")).slice(1).filter((r) => r.length > 1);

describe("Australian government wealth", () => {
  it("matches the schema and has every series in every unit", () => {
    HistoryData.parse(raw);
    for (const v of govWealth.places[0].views) {
      for (const u of v.units.flatMap((u) => (u.real ? [u, u.real] : [u])))
        for (const s of [...v.series, ...(v.total ? [v.total] : [])]) expect(v.data.values[u.key], `${v.id} ${u.key}`).toHaveProperty(s.key);
      for (const b of v.breaks ?? []) expect(v.data.years).toContain(b.year);
    }
  });

  it("groups every balance sheet line, so that the parts add up to the printed net worth", () => {
    const { years, values } = view("balance").data;
    years.forEach((y, i) => {
      const parts = view("balance").series.reduce((t, s) => t + values.dollars[s.key][i]!, 0);
      expect(Math.abs(parts - values.dollars.netWorth[i]!), String(y)).toBeLessThan(0.01);
    });
  });

  it("matches figures read from the source documents by eye", () => {
    expect(at("balance", "dollars", "netWorth", 2026)).toBe(-639.502);
    expect(at("balance", "dollars", "super", 2026)).toBe(-309.912);
    expect(at("balance", "dollars", "equity", 2001)).toBe(52.622);
    expect(at("levels", "dollars", "all", 2024)).toBe(1358.5);
    expect(at("levels", "dollars", "statesCouncils", 2010)).toBe(938.4);
    expect(at("levels", "dollars", "states", 2010)).toBeNull();
    expect(at("purpose", "pounds", "war", 1921)).toBeCloseTo(331.773, 3);
    expect(at("purpose", "pounds", "war", 1946)).toBeCloseTo(1685.841, 3);
    expect(at("debt", "gdp", "commonwealth", 2026)).toBe(33.2);
    expect(at("debt", "gdp", "commonwealth", 1950)! + at("debt", "gdp", "states", 1950)!).toBeCloseTo(107.4, 1);
  });

  // Table B.7 of the 2025-26 Final Budget Outcome. Earlier years there were revised after first publication.
  it("agrees with the official share of GDP from 2017", () => {
    const official = [-22.2, -22.6, -27.8, -33.4, -34.7, -24.9, -20.9, -19.8, -22.1, -21.8];
    official.forEach((v, i) => expect(Math.abs(at("balance", "gdp", "netWorth", 2017 + i)! - v)).toBeLessThan(0.2));
  });

  it("adjusts money for inflation with June quarter prices", () => {
    // RBA table G1: June 2026 over June of the year.
    expect(at("balance", "dollarsReal", "netWorth", 2026)).toBe(-639.502);
    const ratio = (id: string, unit: string, key: string, y: number) => at(id, `${unit}Real`, key, y)! / at(id, unit, key, y)!;
    expect(ratio("balance", "dollars", "borrowing", 2001)).toBeCloseTo(ratio("levels", "dollars", "all", 2001), 2);
    // Two dollars to the pound, and millions to billions.
    expect((ratio("purpose", "pounds", "war", 1950) * 1000) / 2).toBeCloseTo(ratio("debt", "dollars", "commonwealth", 1950), 1);
    expect(at("purpose", "poundsReal", "war", 1921)).toBeNull();
    expect(at("purpose", "poundsReal", "war", 1922)).not.toBeNull();
  });

  it("works groups add up to the printed totals", () => {
    const totals: Record<number, number> = { 1914: 20546970, 1921: 53710882, 1939: 171625919, 1946: 430944709, 1962: 2493236501 };
    for (const [y, total] of Object.entries(totals))
      expect(csv("capital-works").filter((r) => r[0] === y).reduce((t, r) => t + Number(r[3]), 0)).toBe(total);
  });

  it("stacks assets up and liabilities down from zero", () => {
    const v = view("balance");
    const last = v.data.years.length - 1;
    const s = stackAt(v, "dollars", last);
    expect(s[0]).toMatchObject({ key: "equipment", from: 0 });
    expect(s.find((x) => x.key === "borrowing")!.from).toBeCloseTo(0);
    expect(Math.max(...s.map((x) => x.to))).toBeCloseTo(926.192, 2);
    expect(Math.min(...s.map((x) => x.to))).toBeCloseTo(-1565.694, 1);
    expect(extent(v, "dollars")[0]).toBeCloseTo(-1565.694, 1);
  });
});

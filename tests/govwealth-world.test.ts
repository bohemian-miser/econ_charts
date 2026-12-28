import { describe, expect, it } from "vitest";
import { govWealth } from "@/charts/govwealth";
import { HistoryData } from "@/lib/history";
import raw from "@/data/govwealth-world.json";

const data = HistoryData.parse(raw);
const CODES = ["AUS", "NZL", "GBR", "USA", "CAN", "NOR", "JPN"];
const at = (code: string, key: string, year: number, unit = "money") => {
  const { years, values } = data[code];
  return values[unit][key][years.indexOf(year)];
};

describe("government wealth by country", () => {
  it("has every series in every unit, and no empty series", () => {
    for (const place of govWealth.places.slice(1))
      for (const v of place.views)
        for (const u of v.units.flatMap((u) => (u.real ? [u, u.real] : [u])))
          for (const s of [...v.series, ...(v.total ? [v.total] : [])]) {
            const cells = v.data.values[u.key][s.key];
            expect(cells, `${place.name} ${u.key} ${s.key}`).toBeDefined();
            expect(cells.some((c) => c !== null)).toBe(true);
          }
  });

  it("parts add up to net worth", () => {
    const parts = ["natural", "land", "built", "investments", "loans", "equity", "borrowing", "pensions", "other"];
    for (const c of CODES)
      for (const y of data[c].years) {
        const sum = (keys: string[]) => keys.reduce((t, k) => t + (at(c, k, y) ?? 0), 0);
        expect(sum(parts), `${c} ${y}`).toBeCloseTo(at(c, "netWorth", y)!, 1);
        expect(sum(parts.filter((k) => !["natural", "land", "pensions"].includes(k)))).toBeCloseTo(at(c, "alike", y)!, 1);
      }
  });

  it("agrees with each country's own statistics", () => {
    const near = (value: number, official: number, share: number) => expect(Math.abs(value / official - 1)).toBeLessThan(share);
    // Stats NZ, general government, June 2025.
    near(at("NZL", "netWorth", 2025)!, 469.295, 0.005);
    // Cabinet Office of Japan, December 2024, ¥ trillion.
    near(at("JPN", "netWorth", 2024)!, 427, 0.03);
    // Treasury, all governments, June of each year. Treasury doesn't count minerals. A year's slip would show here.
    for (const [y, treasury] of [[2000, 403], [2020, 690.7], [2021, 696.1], [2024, 1358.5]])
      near(at("AUS", "netWorth", y)! - at("AUS", "natural", y)!, treasury, 0.03);
  });

  it("shows what a country doesn't report as missing, not zero", () => {
    expect(at("USA", "land", 2020)).toBeNull();
    expect(at("NOR", "land", 2020)).toBeNull();
    for (const c of ["NZL", "GBR", "USA", "NOR", "JPN"]) expect(at(c, "natural", 2020)).toBeNull();
    for (const c of ["NOR", "JPN"]) expect(at(c, "pensions", 2020)).toBeNull();
    expect(data.published.values.gdp).not.toHaveProperty("USA");
    expect(data.published.values.gdp).not.toHaveProperty("NOR");
  });

  it("adjusts for inflation to 2024 prices", () => {
    for (const c of CODES) expect(at(c, "netWorth", 2024, "moneyReal")).toBeCloseTo(at(c, "netWorth", 2024)!, 2);
    expect(at("USA", "netWorth", 2025, "moneyReal")).toBeNull();
    expect(at("USA", "borrowing", 1970, "moneyReal")! / at("USA", "borrowing", 1970)!).toBeGreaterThan(7);
  });
});

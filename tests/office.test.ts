import { expect, test } from "vitest";
import { govWealth } from "@/charts/govwealth";
import { OFFICES, hasTimeline, inOffice, officeBands } from "@/lib/office";

test("governments are in date order", () => {
  for (const { governments, sides } of Object.values(OFFICES)) {
    const dates = governments.map((g) => g.from);
    expect(dates).toEqual([...dates].sort());
    for (const g of governments) expect(sides.map((s) => s.key)).toContain(g.side);
  }
});

test("names everyone in office during a year", () => {
  expect(inOffice(OFFICES.AUS, 2021)).toBe("Coalition");
  expect(inOffice(OFFICES.AUS, 2022)).toBe("Coalition, then Labor from 23 May");
  expect(inOffice(OFFICES.AUS, 2007)).toBe("Coalition, then Labor from 3 December");
  expect(inOffice(OFFICES.AUS, 1917)).toBe("National Labor, then Nationalist from 17 February");
});

test("a column is split where the change of government falls in its year", () => {
  const bands = officeBands(OFFICES.AUS, [2021, 2022, 2023]);
  expect(bands.map((b) => b.side.key)).toEqual(["other", "labor"]);
  // 23 May is 142 days into 2022.
  expect(bands[1].from).toBeCloseTo(1 + 142 / 365, 6);
});

test("bands cover every yearly view with no gaps", () => {
  let checked = 0;
  for (const place of govWealth.places)
    for (const { data } of place.views) {
      if (!place.office || !hasTimeline(data.years)) continue;
      const bands = officeBands(place.office, data.years);
      expect(bands[0].from, place.name).toBe(0);
      expect(bands.at(-1)!.to).toBe(data.years.length);
      bands.slice(1).forEach((b, i) => expect(b.from).toBe(bands[i].to));
      checked++;
    }
  // Five for Australia, whose capital works view has separate dates, and one for each other country.
  expect(checked).toBe(11);
});

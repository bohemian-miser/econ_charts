import { expect, test } from "vitest";
import { govWealth } from "@/charts/govwealth";
import { GOVERNMENTS, hasTimeline, inOffice, officeBands } from "@/lib/office";

test("governments are in date order", () => {
  const dates = GOVERNMENTS.map((g) => g.from);
  expect(dates).toEqual([...dates].sort());
});

test("names everyone in office during a year", () => {
  expect(inOffice(2021)).toBe("Coalition");
  expect(inOffice(2022)).toBe("Coalition, then Labor from 23 May");
  expect(inOffice(2007)).toBe("Coalition, then Labor from 3 December");
  expect(inOffice(1917)).toBe("National Labor, then Nationalist from 17 February");
});

test("a column is split where the change of government falls in its year", () => {
  const bands = officeBands([2021, 2022, 2023]);
  expect(bands.map((b) => b.side)).toEqual(["other", "labor"]);
  // 23 May is 142 days into 2022.
  expect(bands[1].from).toBeCloseTo(1 + 142 / 365, 6);
});

test("bands cover every yearly view with no gaps", () => {
  const yearly = govWealth.views.filter((v) => hasTimeline(v.data.years));
  expect(yearly).toHaveLength(govWealth.views.length - 1);
  for (const { data } of yearly) {
    const bands = officeBands(data.years);
    expect(bands[0].from).toBe(0);
    expect(bands.at(-1)!.to).toBe(data.years.length);
    bands.slice(1).forEach((b, i) => expect(b.from).toBe(bands[i].to));
  }
});

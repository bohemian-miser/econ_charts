import { expect, test } from "vitest";
import { govWealth } from "@/charts/govwealth";
import { GOVERNMENTS, hasTimeline, inOffice, officeBands } from "@/lib/office";

test("governments are in date order", () => {
  const dates = GOVERNMENTS.map((g) => g.from);
  expect(dates).toEqual([...dates].sort());
});

test("party in office on 30 June", () => {
  expect(inOffice(1913)?.party).toBe("Commonwealth Liberal");
  expect(inOffice(1916)?.party).toBe("Labor");
  expect(inOffice(1949)?.party).toBe("Labor");
  expect(inOffice(2007)?.party).toBe("Coalition");
  expect(inOffice(2008)?.party).toBe("Labor");
  expect(inOffice(2022)?.party).toBe("Labor");
});

test("a change of government falls at its date inside the year to 30 June", () => {
  const bands = officeBands([2007, 2008, 2009]);
  expect(bands.map((b) => b.side)).toEqual(["other", "labor"]);
  // 3 December 2007 is 155 days into the 366 days from 1 July 2007.
  expect(bands[1].from).toBeCloseTo(1 + 155 / 366, 6);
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

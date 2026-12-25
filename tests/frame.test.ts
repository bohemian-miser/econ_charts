import { describe, expect, it } from "vitest";
import type { Dataset } from "@/lib/dataset";
import { blend, createRace, keyframe, type RaceSettings } from "@/lib/race/frame";

const dataset: Dataset = {
  id: "t",
  label: "t",
  years: [2000, 2001, 2005],
  series: {
    a: { AUS: [1, 9, 1], USA: [5, 5, null], FRA: [4, 4, 4], DEU: [3, 3, 3], JPN: [2, 2, 2] },
    b: { AUS: [0, 1, 1], USA: [1, 1, 1], FRA: [1, 1, 1], DEU: [1, 1, 1], JPN: [-1, -1, -1] },
  },
  sources: [{ name: "t", code: "t", url: null, lastUpdated: "t", retrieved: "2026-01-01" }],
  notes: [],
  projectedYears: [2005],
};
const settings = (o: Partial<RaceSettings> = {}): RaceSettings => ({
  dataset,
  series: ["a", "b"],
  topN: 2,
  pins: ["AUS", "USA"],
  hidden: new Set(),
  eligible: null,
  ...o,
});
const codes = (f: { rows: { code: string; outside: boolean }[] }, outside: boolean) =>
  f.rows.filter((r) => r.outside === outside).map((r) => r.code);

describe("keyframe", () => {
  it("ranks by the sum and puts a pinned country below the line when it misses the cut", () => {
    const f = keyframe(settings(), 2000);
    expect(codes(f, false)).toEqual(["USA", "FRA"]);
    expect(codes(f, true)).toEqual(["AUS"]);
    expect(f.rows.find((r) => r.code === "AUS")).toMatchObject({ rank: 4, actual: [1, 0], tone: "pinA" });
    expect(f.divider).toBe(1);
  });

  it("has no line when both pinned countries make the cut", () => {
    expect(keyframe(settings(), 2001).divider).toBe(0);
  });

  it("shows a pinned country with a missing component as N/A", () => {
    expect(keyframe(settings(), 2005).rows.find((r) => r.code === "USA")).toMatchObject({
      actual: null,
      values: null,
      rank: null,
      outside: true,
    });
  });

  it("rescales the axis when the leader is hidden, and keeps global ranks", () => {
    const f = keyframe(settings({ hidden: new Set(["AUS"]) }), 2001);
    expect(f.hi).toBe(6);
    expect(f.rows[0]).toMatchObject({ code: "USA", rank: 2, slot: 0 });
  });

  it("extends the axis below zero for negative values", () => {
    expect(keyframe(settings({ topN: 5 }), 2000).lo).toBe(-1);
  });
});

describe("eligible countries", () => {
  it("leaves out the rest but keeps pinned countries and global ranks", () => {
    const f = keyframe(settings({ eligible: new Set(["DEU"]), topN: 5 }), 2000);
    expect(f.rows.map((r) => [r.code, r.rank])).toEqual([["USA", 1], ["DEU", 3], ["AUS", 4]]);
  });
  it("shrinks the chart when fewer countries remain than rows asked for", () => {
    expect(createRace(settings({ eligible: new Set(["DEU"]), topN: 5 })).rows).toBe(3);
    expect(createRace(settings({ topN: 2 })).rows).toBe(2);
  });
});

describe("blend", () => {
  const race = createRace(settings());
  it("prints only figures from the source, never tweened ones", () => {
    for (let t = 0; t <= 2; t += 0.05) {
      const f = race.at(t);
      expect(dataset.years).toContain(f.year);
      const key = keyframe(settings(), f.year);
      for (const r of f.rows) {
        const k = key.rows.find((x) => x.code === r.code);
        if (k) expect(r.actual).toEqual(k.actual);
      }
    }
  });
  it("tweens lengths and keeps every bar inside the axis", () => {
    const mid = blend(race.at(0), race.at(1), 0.5);
    expect(mid.rows.find((r) => r.code === "AUS")!.values).toEqual([5, 0.5]);
    for (let t = 0; t <= 2; t += 0.05) {
      const f = race.at(t);
      for (const r of f.rows) expect((r.values ?? []).filter((v) => v > 0).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(f.hi);
    }
  });
});

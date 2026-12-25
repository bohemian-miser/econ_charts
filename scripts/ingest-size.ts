/** Fetch population and GDP for one recent year, for the country size filters. */
import { LAST_YEAR } from "../lib/dataset";
import { loadImf } from "./imf";
import { readJson, saveDataset } from "./shared";

/** The latest year that isn't a projection. */
const YEAR = LAST_YEAR - 1;

const known = readJson<{ code: string }[]>("data/countries.json").map((c) => c.code);
const [population, gdp] = await loadImf(["LP", "NGDPD"]);
const codes = known.filter((c) => population.values[c]?.[YEAR] != null || gdp.values[c]?.[YEAR] != null);
const pick = (from: typeof gdp) => Object.fromEntries(codes.map((c) => [c, [from.values[c]?.[YEAR] ?? null]]));

saveDataset("data/country-size.json", {
  id: "country-size",
  label: "IMF",
  years: [YEAR],
  series: { population: pick(population), gdp: pick(gdp) },
  sources: [population.source, gdp.source],
  notes: ["Population in millions; GDP in billions of current US dollars."],
  projectedYears: [],
});

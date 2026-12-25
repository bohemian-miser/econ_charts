/** Build data/countries.json: ISO3 codes, display names, and the names each source uses. */
import { writeFileSync } from "node:fs";
import { getJson } from "./shared";

interface WbCountry {
  id: string;
  iso2Code: string;
  name: string;
  region: { value: string };
}

const DISPLAY: Record<string, string> = {
  HKG: "Hong Kong",
  MAC: "Macao",
  MMR: "Myanmar",
  PSE: "West Bank and Gaza",
  COD: "DR Congo",
  COG: "Congo",
  BIH: "Bosnia and Herzegovina",
  TTO: "Trinidad and Tobago",
  ATG: "Antigua and Barbuda",
  STP: "São Tomé and Príncipe",
  VCT: "St. Vincent and the Grenadines",
  KNA: "St. Kitts and Nevis",
  TCA: "Turks and Caicos Islands",
  LCA: "St. Lucia",
  MAF: "St. Martin",
};

const ALIASES: Record<string, string[]> = {
  AUS: ["Commonwealth of Australia"],
  CHN: ["Mainland China", "China, People's Republic of", "PR China"],
  HKG: ["Hong Kong SAR", "Hong Kong SAR, China"],
  MAC: ["Macao SAR", "Macau", "Macau SAR"],
  TWN: ["Taiwan Province of China", "Taiwan, China", "Chinese Taipei"],
  KOR: ["Korea", "South Korea", "Korea, Republic of", "Republic of Korea"],
  RUS: ["Russia", "Russian Federation"],
  TUR: ["Turkey", "Türkiye, Republic of"],
  CZE: ["Czech Republic", "Czechia"],
  GBR: ["UK", "Great Britain"],
  USA: ["US", "U.S.", "United States of America"],
  ARE: ["UAE"],
  COD: ["Congo, Dem. Rep.", "Congo, Democratic Republic", "Democratic Republic of the Congo"],
  COG: ["Congo, Rep.", "Congo, Republic of", "Republic of the Congo"],
  CIV: ["Ivory Coast", "Cote d'Ivoire", "Côte d'Ivoire"],
  CPV: ["Cape Verde", "Cabo Verde"],
  SWZ: ["Swaziland", "Eswatini"],
  MKD: ["Macedonia", "North Macedonia"],
  MMR: ["Burma"],
  TLS: ["Timor-Leste", "East Timor"],
  VCT: ["St. Vincent & Grenadines", "Saint Vincent and the Grenadines"],
  LCA: ["Saint Lucia"],
  VIR: ["Virgin Islands (U.S.)"],
  BRN: ["Brunei"],
  LAO: ["Laos"],
  SYR: ["Syria"],
  PSE: ["Palestine", "Palestinian Territories"],
  VEN: ["Venezuela"],
  IRN: ["Iran"],
  EGY: ["Egypt"],
  YEM: ["Yemen"],
  KGZ: ["Kyrgyzstan"],
  SVK: ["Slovakia"],
  BHS: ["Bahamas"],
  GMB: ["Gambia"],
  SLB: ["Solomon Islands"],
  FSM: ["Micronesia"],
};

const [, rows] = await getJson<[unknown, WbCountry[]]>(
  "https://api.worldbank.org/v2/country?format=json&per_page=400",
);
const english = new Intl.DisplayNames("en", { type: "region" });

const countries = rows
  .filter((r) => r.region.value !== "Aggregates")
  .map((r) => ({ code: r.id, iso2: r.iso2Code, sourceName: r.name }))
  // The World Bank list has no entry for Taiwan.
  .concat({ code: "TWN", iso2: "TW", sourceName: "Taiwan" })
  .map(({ code, iso2, sourceName }) => {
    const icu = /^[A-Z]{2}$/.test(iso2) ? english.of(iso2)! : sourceName;
    // An unknown region comes back as its own code.
    const name = DISPLAY[code] ?? (icu === iso2 ? sourceName : icu);
    const aliases = [...new Set([sourceName, icu, ...(ALIASES[code] ?? [])])].filter((a) => a !== name && a !== iso2);
    return { code, name, aliases };
  })
  .sort((a, b) => a.code.localeCompare(b.code));

writeFileSync("data/countries.json", `[\n${countries.map((c) => `  ${JSON.stringify(c)}`).join(",\n")}\n]\n`);
console.log(`data/countries.json: ${countries.length} countries`);

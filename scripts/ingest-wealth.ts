/** Turn data/sources/ubs-databook-2023.csv into data/wealth-ubs.json, with the same parser as the upload box. */
import { readFileSync } from "node:fs";
import { parseWealthTable, wealthDataset } from "../lib/wealth-table";
import { saveDataset } from "./shared";

const { rows, skipped } = parseWealthTable(readFileSync("data/sources/ubs-databook-2023.csv", "utf8"));
if (skipped.length) throw new Error(`Rows left out:\n${skipped.join("\n")}`);

saveDataset(
  "data/wealth-ubs.json",
  wealthDataset(rows, {
    id: "wealth-ubs-2023",
    label: "UBS / Credit Suisse 2023",
    notes: ["End-of-year values in current US dollars at market exchange rates, so currency swings move the bars."],
    source: {
      name: "UBS / Credit Suisse Global Wealth Databook 2023",
      code: "Table 2-2, median wealth per adult",
      url: "https://elements.visualcapitalist.com/wp-content/uploads/2024/08/global-wealth-databook-2023-ubs.pdf",
      lastUpdated: "2023-08",
      retrieved: "2026-12-25",
    },
  }),
);

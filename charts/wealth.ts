import type { ChartSpec } from "@/lib/chart-spec";
import type { Dataset } from "@/lib/dataset";
import { formatUsd, formatUsdTick } from "@/lib/format";
import { MEDIAN, mergeYears, parseWealthTable, wealthDataset } from "@/lib/wealth-table";
import ubs from "@/data/wealth-ubs.json";

export const wealth: ChartSpec = {
  id: "wealth",
  tab: "Median wealth",
  title: "Median wealth per adult (USD)",
  subtitle: "Net worth of the adult in the middle of each country's distribution, at year end",
  datasets: [ubs as Dataset],
  series: [{ key: MEDIAN, label: "Median wealth per adult" }],
  formatValue: formatUsd,
  formatTick: formatUsdTick,
  defaultPins: ["AUS", "USA"],
  upload: {
    hint: "CSV, TSV or JSON from a UBS or Credit Suisse Global Wealth Report. Use one row per country and year, or one column per year. A single-year table works too; you'll be asked which year it covers.",
    example: "Country,Year,Median wealth per adult (USD)",
    read(text, fileName, year) {
      const table = parseWealthTable(text, year);
      if (table.needsYear) return { kind: "needs-year" };
      const today = new Date().toLocaleDateString("en-CA");
      return {
        kind: "ok",
        skipped: table.skipped,
        dataset: wealthDataset(table.rows, {
          id: `upload:${fileName}`,
          label: fileName,
          notes: [],
          source: {
            name: `Your file, ${fileName}`,
            code: "Median wealth per adult",
            url: null,
            lastUpdated: "not stated in the file",
            retrieved: today,
          },
        }),
      };
    },
    merge: mergeYears,
  },
};

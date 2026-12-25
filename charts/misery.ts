import type { ChartSpec } from "@/lib/chart-spec";
import type { Dataset } from "@/lib/dataset";
import { formatPercent, formatPercentExact, formatPercentTick } from "@/lib/format";
import imf from "@/data/misery-imf.json";
import worldBank from "@/data/misery-worldbank.json";

export const misery: ChartSpec = {
  id: "misery",
  tab: "Misery index",
  title: "Unemployment + inflation (misery index)",
  subtitle: "Unemployment rate plus annual consumer price inflation, highest total first",
  datasets: [imf as Dataset, worldBank as Dataset],
  series: [
    { key: "unemployment", label: "Unemployment" },
    { key: "inflation", label: "Inflation" },
  ],
  totalLabel: "Combined total",
  formatValue: formatPercent,
  formatTick: formatPercentTick,
  formatExact: formatPercentExact,
  defaultPins: ["AUS", "USA"],
};

import type { Dataset } from "./schema";

export interface SeriesSpec {
  /** Key in `Dataset.series`. */
  key: string;
  label: string;
}

export type UploadResult =
  | { kind: "ok"; dataset: Dataset; skipped: string[] }
  | { kind: "needs-year" };

export interface UploadSpec {
  /** What the file should contain. */
  hint: string;
  example: string;
  /** Throws an Error with a readable message when the file can't be used. */
  read(text: string, fileName: string, year?: number): UploadResult;
  /** Combine an upload with the built-in data. */
  merge(base: Dataset, upload: Dataset): Dataset;
}

/** Everything that differs from one bar chart race to the next. */
export interface ChartSpec {
  /** Used in the URL hash and in GIF file names. */
  id: string;
  tab: string;
  title: string;
  subtitle: string;
  /** The first is shown by default; more than one adds a source picker. */
  datasets: [Dataset, ...Dataset[]];
  /** Stacked from the axis outwards. Bars are ranked by the sum. */
  series: [SeriesSpec] | [SeriesSpec, SeriesSpec];
  /** Name for the sum, when there are two series. */
  totalLabel?: string;
  formatValue(v: number): string;
  formatTick(v: number): string;
  /** Full precision, for the tooltip and table. Defaults to `formatValue`. */
  formatExact?(v: number): string;
  defaultPins: [string, string];
  upload?: UploadSpec;
}

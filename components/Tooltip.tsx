import type { ChartSpec } from "@/lib/chart-spec";
import { countryName } from "@/lib/countries";
import { type Dataset, cell } from "@/lib/dataset";

interface Props {
  code: string;
  x: number;
  y: number;
  held: boolean;
  spec: ChartSpec;
  dataset: Dataset;
  year: number;
  rank: number | null;
  of: number;
  onHide(): void;
  onClose(): void;
}

export function Tooltip({ code, x, y, held, spec, dataset, year, rank, of, onHide, onClose }: Props) {
  const exact = spec.formatExact ?? spec.formatValue;
  const values = spec.series.map((s) => cell(dataset, s.key, code, year));
  const total = values.every((v) => v !== null) ? values.reduce((a, b) => a + b, 0) : null;
  const lines = [
    ...spec.series.map((s, i) => [s.label, values[i]] as const),
    ...(spec.totalLabel ? [[spec.totalLabel, total] as const] : []),
  ];
  return (
    <div
      role={held ? "dialog" : "tooltip"}
      aria-label={countryName(code)}
      data-testid="tooltip"
      className={`absolute z-10 w-56 rounded-lg border border-neutral-200 bg-white p-3 text-xs shadow-lg ${held ? "" : "pointer-events-none"}`}
      style={{
        left: `clamp(0px, ${x + 14}px, calc(100% - 14rem))`,
        top: y + 14,
      }}
    >
      <p className="mb-1.5 flex justify-between text-sm font-semibold">
        <span>{countryName(code)}</span>
        <span className="text-neutral-600">{year}</span>
      </p>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5">
        {lines.map(([label, v]) => (
          <div key={label} className="contents">
            <dt className="text-neutral-600">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{v === null ? "N/A" : exact(v)}</dd>
          </div>
        ))}
        <dt className="text-neutral-600">Global rank</dt>
        <dd className="text-right font-medium tabular-nums">{rank === null ? "N/A" : `${rank} of ${of}`}</dd>
      </dl>
      {dataset.projectedYears.includes(year) && <p className="mt-1.5 text-neutral-600">Projection</p>}
      {held && (
        <div className="mt-2 flex justify-between border-t border-neutral-200 pt-2">
          <button type="button" className="cursor-pointer font-medium underline" onClick={onHide}>
            Hide from chart
          </button>
          <button type="button" className="cursor-pointer text-neutral-600" onClick={onClose}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}

import type { ChartSpec } from "@/lib/chart-spec";
import { countryName } from "@/lib/countries";
import type { Standing } from "@/lib/race/frame";

export function DataTable({ spec, rows, year }: { spec: ChartSpec; rows: Standing[]; year: number }) {
  const exact = spec.formatExact ?? spec.formatValue;
  return (
    <details className="mt-3 text-xs">
      <summary className="cursor-pointer text-neutral-600">Table of all {rows.length} countries, {year}</summary>
      <div className="mt-2 max-h-96 overflow-auto">
        <table className="w-full text-right tabular-nums">
          <thead className="sticky top-0 bg-white text-neutral-600">
            <tr className="border-b border-neutral-200">
              <th className="w-12 py-1.5 pr-3 font-medium">Rank</th>
              <th className="py-1.5 text-left font-medium">Country</th>
              {spec.series.map((s) => (
                <th key={s.key} className="py-1.5 pl-3 font-medium">
                  {s.label}
                </th>
              ))}
              {spec.totalLabel && <th className="py-1.5 pl-3 font-medium">{spec.totalLabel}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.code} className="border-b border-neutral-100">
                <td className="py-1 pr-3 text-neutral-600">{r.rank}</td>
                <td className="text-left">{countryName(r.code)}</td>
                {r.values.map((v, i) => (
                  <td key={spec.series[i].key} className="pl-3">
                    {exact(v)}
                  </td>
                ))}
                {spec.totalLabel && <td className="pl-3 font-medium">{exact(r.total)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

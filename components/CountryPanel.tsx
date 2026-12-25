import { useState } from "react";
import { formatEach } from "@/lib/format";
import { FILL, PIN_TONES } from "@/lib/race/theme";
import { control } from "./styles";

interface Props {
  countries: { code: string; name: string; peak: number[]; year: number }[];
  /** How many there are before the size filters. */
  total: number;
  hidden: ReadonlySet<string>;
  pins: readonly [string, string];
  formatValue(v: number): string;
  onToggle(code: string, visible: boolean): void;
  onAll(visible: boolean): void;
}

export function CountryPanel({ countries, total, hidden, pins, formatValue, onToggle, onAll }: Props) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = countries.filter((c) => c.name.toLowerCase().includes(q));
  return (
    <aside className="flex max-h-80 min-w-0 flex-col lg:max-h-[36rem]" aria-label="Countries on the chart">
      <div className="flex items-baseline justify-between text-xs">
        <h2 className="text-sm font-semibold">Countries</h2>
        <span className="flex gap-3">
          <button type="button" className="cursor-pointer underline" onClick={() => onAll(true)}>
            Show all
          </button>
          <button type="button" className="cursor-pointer underline" onClick={() => onAll(false)}>
            Hide all
          </button>
        </span>
      </div>
      <input
        type="search"
        placeholder="Search"
        aria-label="Search countries"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={`${control} mt-2 w-full`}
      />
      <p className="mt-2 text-[11px] text-neutral-600">
        {countries.length < total && `${countries.length} of ${total}. `}Sorted by highest single year
      </p>
      <ul className="mt-1 min-h-0 flex-1 overflow-y-auto pr-1">
        {matches.map((c) => {
          const pin = pins.indexOf(c.code);
          return (
            <li key={c.code}>
              <label className="relative flex cursor-pointer items-center gap-2 rounded px-1 py-1.5 text-sm hover:bg-neutral-50">
                <input
                  type="checkbox"
                  role="switch"
                  className="peer sr-only"
                  checked={!hidden.has(c.code)}
                  onChange={(e) => onToggle(c.code, e.target.checked)}
                  aria-label={c.name}
                />
                <span
                  aria-hidden
                  className="relative h-4 w-7 shrink-0 rounded-full bg-neutral-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-3 after:w-3 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-neutral-700 peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                />
                {pin >= 0 && (
                  <span aria-hidden className="h-2.5 w-2.5 shrink-0" style={{ background: FILL[PIN_TONES[pin]][0] }} />
                )}
                <span className={`min-w-0 flex-1 truncate ${pin >= 0 ? "font-semibold" : ""}`}>{c.name}</span>
                <span className="text-[11px] tabular-nums text-neutral-600" title={`Highest in ${c.year}`}>
                  {formatEach(c.peak, formatValue)}
                </span>
              </label>
            </li>
          );
        })}
        {!matches.length && <li className="py-2 text-sm text-neutral-600">No match</li>}
      </ul>
    </aside>
  );
}

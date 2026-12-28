"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { ticks } from "d3-array";
import { type HistorySpec, type HistoryUnit, type HistoryViewSpec, extent, stackAt } from "@/lib/history";
import { yearRanges } from "@/lib/format";
import { type Office, hasTimeline, inOffice, officeBands } from "@/lib/office";
import { INK } from "@/lib/race/theme";
import { control } from "./styles";

const HEIGHT = 440;
const LABEL_ROW = 16;
const BOTTOM = 26;
const MAX_BAR = 24;

interface PlotProps {
  view: HistoryViewSpec;
  unit: HistoryUnit;
  index: number;
  /** Set when the background is coloured by who governed. */
  office?: Office;
  onIndex(i: number): void;
}

function Plot({ view, unit, index, office, onIndex }: PlotProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  useEffect(() => {
    const el = box.current!;
    const measure = new ResizeObserver(() => el.clientWidth && setWidth(el.clientWidth));
    measure.observe(el);
    return () => measure.disconnect();
  }, []);

  const { years } = view.data;
  // Side by side the labels would collide on a phone, so there each gets its own row.
  const rows = width < 560 ? (view.breaks?.length ?? 1) : 1;
  const top = 18 + rows * LABEL_ROW;
  const table = view.data.values[unit.key];
  const [lo, hi] = extent(view, unit.key);
  const marks = ticks(lo, hi, 7);
  const step = marks[1] - marks[0];
  const full = unit.key === "share";
  const min = lo < marks[0] ? marks[0] - step : marks[0];
  const max = full ? 100 : hi > marks.at(-1)! ? marks.at(-1)! + step : marks.at(-1)!;
  const grid = [...new Set([min, ...marks, max])];

  const left = 12 + 7 * Math.max(...grid.map((g) => unit.tick(g).length));
  const right = 10;
  const band = (width - left - right) / years.length;
  const bar = Math.min(years.length < 8 ? 56 : MAX_BAR, Math.max(1.5, band - Math.min(2, band * 0.25)));
  const x = (i: number) => left + band * (i + 0.5);
  const y = (v: number) => top + ((max - v) / (max - min)) * (HEIGHT - top - BOTTOM);
  const gap = bar > 6 ? 2 : 1;

  const path = (cells: (number | null)[]) =>
    cells.map((v, i) => (v === null ? "" : `${i === 0 || cells[i - 1] === null ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)).join("");

  const every = [1, 2, 5, 10, 20].find((n) => band * n >= 38) ?? 20;
  const labelled = (i: number) => every === 1 || years[i] % every === 0;

  const point = (e: PointerEvent) => {
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left;
    onIndex(Math.max(0, Math.min(years.length - 1, Math.floor((at - left) / band))));
  };

  const lines = view.form === "lines" ? view.series : view.total ? [view.total] : [];

  return (
    <div ref={box} className="min-w-0 flex-1">
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`${view.title}, ${years[0]} to ${years.at(-1)}, ${unit.label}. The figures are in the table below.`}
        className="block touch-pan-y select-none"
        onPointerMove={point}
        onPointerDown={point}
      >
        {office &&
          officeBands(office, years).map((b) => (
            <rect
              key={b.from}
              x={left + band * b.from}
              y={top}
              width={band * (b.to - b.from)}
              height={HEIGHT - top - BOTTOM}
              fill={b.side.fill}
              data-testid="office"
            />
          ))}
        <rect
          x={x(index) - band / 2}
          y={top}
          width={band}
          height={HEIGHT - top - BOTTOM}
          fill={INK.axis}
          fillOpacity={office ? 0.4 : 0.2}
          data-testid="cursor"
        />
        {grid.map((g) => (
          <g key={g}>
            <line x1={left} x2={width - right} y1={y(g)} y2={y(g)} stroke={g === 0 ? INK.axis : INK.grid} />
            <text x={left - 6} y={y(g)} dy="0.32em" textAnchor="end" fontSize={11} fill={INK.secondary} className="tabular-nums">
              {unit.tick(g)}
            </text>
          </g>
        ))}

        {view.form === "stack" &&
          years.map((year, i) => (
            <g key={year}>
              {stackAt(view, unit.key, i).map(({ key, from, to }) => {
                const start = Math.min(y(from), y(to));
                const size = Math.abs(y(from) - y(to));
                // The gap comes off the end away from zero, so each column still starts on the axis.
                const inset = size > gap * 2 ? gap : 0;
                return (
                  <rect
                    key={key}
                    x={x(i) - bar / 2}
                    y={to > from ? start + inset : start}
                    width={bar}
                    height={size - inset}
                    fill={view.series.find((s) => s.key === key)!.color}
                  />
                );
              })}
            </g>
          ))}

        {/* Full-height columns can hide the background, so the parties also run along the foot. */}
        {office &&
          officeBands(office, years).map((b) => (
            <rect
              key={b.from}
              x={left + band * b.from}
              y={HEIGHT - BOTTOM + 1}
              width={band * (b.to - b.from)}
              height={4}
              fill={b.side.strip}
            />
          ))}

        {view.breaks?.map((b, n) => {
          const at = left + band * years.indexOf(b.year);
          const flip = at + (b.label.length + 6) * 6.2 > width;
          const labelY = 14 + (rows > 1 ? n : 0) * LABEL_ROW;
          return (
            <g key={b.year}>
              <line x1={at} x2={at} y1={labelY + 4} y2={HEIGHT - BOTTOM} stroke={INK.secondary} strokeDasharray="6 4" />
              <text x={flip ? at - 4 : at + 4} y={labelY} textAnchor={flip ? "end" : "start"} fontSize={11} fill={INK.secondary} stroke={INK.surface} strokeWidth={4} paintOrder="stroke">
                {b.year}: {b.label}
              </text>
            </g>
          );
        })}

        {lines.map((s) => (
          <g key={s.key}>
            <path d={path(table[s.key])} fill="none" stroke={INK.surface} strokeWidth={5} strokeLinejoin="round" />
            <path d={path(table[s.key])} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {table[s.key][index] !== null && (
              <circle cx={x(index)} cy={y(table[s.key][index]!)} r={5} fill={s.color} stroke={INK.surface} strokeWidth={2} />
            )}
          </g>
        ))}

        {years.map(
          (year, i) =>
            labelled(i) && (
              <text key={year} x={x(i)} y={HEIGHT - 8} textAnchor="middle" fontSize={11} fill={INK.secondary} className="tabular-nums">
                {year}
              </text>
            ),
        )}
      </svg>
      <input
        type="range"
        aria-label="Year"
        aria-valuetext={String(years[index])}
        min={0}
        max={years.length - 1}
        value={index}
        onChange={(e) => onIndex(Number(e.target.value))}
        style={{ marginLeft: left, width: width - left - right }}
        className="mt-1 block accent-neutral-800"
      />
    </div>
  );
}

/** The chosen year's figures. Doubles as the legend. */
function Reading({ view, unit, index, office, hidden, onToggle }: Omit<PlotProps, "onIndex"> & { hidden: Set<string>; onToggle(key: string): void }) {
  const table = view.data.values[unit.key];
  const groups = [...new Set(view.series.map((s) => s.group))];
  const sum = (keys: string[]) => keys.reduce((t, k) => t + (table[k][index] ?? 0), 0);
  const adds = view.form === "stack" && unit.key !== "share";
  return (
    <div className="w-full shrink-0 text-sm lg:w-72" data-testid="reading">
      <p className="font-semibold">{view.yearLabel(view.data.years[index])}</p>
      {office && (
        <p className="text-neutral-600">
          {office.label}: {inOffice(office, view.data.years[index])}
        </p>
      )}
      {groups.map((group) => {
        const series = view.series.filter((s) => s.group === group);
        // Debts are stored as negatives but read as amounts owed.
        const owed = sum(series.map((s) => s.key)) < 0 ? -1 : 1;
        return (
          <div key={group ?? ""} className="mt-3">
            {adds && (
              <p className="flex justify-between border-b border-neutral-200 pb-1 font-medium">
                <span>{group ?? "Total"}</span>
                <span className="tabular-nums">{unit.format(Math.abs(sum(series.map((s) => s.key))))}</span>
              </p>
            )}
            <ul>
              {series.map((s) => {
                const v = table[s.key][index];
                const value = v === null ? "N/A" : unit.format(view.form === "stack" ? v * owed : v);
                if (view.choose)
                  return (
                    <li key={s.key}>
                      <label className="flex cursor-pointer items-center gap-2 py-1">
                        <input type="checkbox" checked={!hidden.has(s.key)} onChange={() => onToggle(s.key)} style={{ accentColor: s.color }} />
                        <span className="h-3 w-3 shrink-0" style={{ background: s.color }} />
                        <span className="flex-1">{s.label}</span>
                        <span className="tabular-nums">{value}</span>
                      </label>
                    </li>
                  );
                return (
                  <li key={s.key} className="flex items-start gap-2 py-1">
                    <span className="mt-1 h-3 w-3 shrink-0" style={{ background: s.color }} />
                    <span className="flex-1">
                      {s.label}
                      {s.detail && <span className="block text-xs text-neutral-600">{s.detail}</span>}
                    </span>
                    <span className="tabular-nums">{value}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {view.total && (
        <p className="mt-2 flex items-center gap-2 border-t border-neutral-300 pt-2 font-semibold">
          <span className="h-0.5 w-3 shrink-0" style={{ background: view.total.color }} />
          <span className="flex-1">{view.total.label}</span>
          <span className="tabular-nums">{unit.format(table[view.total.key][index]!)}</span>
        </p>
      )}
    </div>
  );
}

function Figures({ view, unit }: { view: HistoryViewSpec; unit: HistoryUnit }) {
  const table = view.data.values[unit.key];
  const columns = view.total ? [...view.series, view.total] : view.series;
  return (
    <details className="mt-4 text-xs">
      <summary className="cursor-pointer text-neutral-600">Table of every year, {unit.label}</summary>
      <div className="mt-2 max-h-96 overflow-auto">
        <table className="w-full text-right tabular-nums">
          <thead className="sticky top-0 bg-white text-neutral-600">
            <tr className="border-b border-neutral-200 align-bottom">
              <th className="py-1.5 text-left font-medium">Year</th>
              {columns.map((s) => (
                <th key={s.key} className="py-1.5 pl-3 font-medium">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.data.years.map((year, i) => (
              <tr key={year} className="border-b border-neutral-100">
                <td className="py-1 text-left">{year}</td>
                {columns.map((s) => {
                  const v = table[s.key][i];
                  return (
                    <td key={s.key} className="pl-3">
                      {v === null ? "N/A" : unit.format(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function HistoryChart({ spec }: { spec: HistorySpec }) {
  const [placeId, setPlaceId] = useState(spec.places[0].id);
  const place = spec.places.find((p) => p.id === placeId)!;
  const [viewId, setViewId] = useState(place.views[0].id);
  const view = place.views.find((v) => v.id === viewId) ?? place.views[0];
  const [unitKey, setUnitKey] = useState(view.units[0].key);
  const [hidden, setHidden] = useState(new Set<string>());
  const money = view.units.find((u) => u.real);
  // Dollars in one country and pounds in the next: stay on money when switching.
  const measure = view.units.find((u) => u.key === unitKey) ?? (unitKey === "gdp" || unitKey === "share" ? view.units[0] : (money ?? view.units[0]));
  const [adjusted, setAdjusted] = useState(false);
  const unit = (adjusted && measure.real) || measure;
  // The year itself, so that it stays put when switching country.
  const [chosen, setChosen] = useState<number | null>(null);
  const { years } = view.data;
  const nearest = chosen === null ? -1 : years.findLastIndex((y) => y <= chosen);
  // Comparisons open on the latest year that every country has.
  const latest = view.choose
    ? years.findLastIndex((_, i) => view.series.every((s) => view.data.values[unit.key][s.key][i] !== null))
    : years.length - 1;
  const index = chosen === null ? latest : Math.max(0, nearest);
  const [byParty, setByParty] = useState(false);
  const canShade = place.office !== undefined && hasTimeline(years);
  const office = byParty && canShade ? place.office : undefined;
  const drawn = view.choose ? { ...view, series: view.series.filter((s) => !hidden.has(s.key)) } : view;

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
      <h1 className="text-xl font-semibold tracking-tight">{view.title}</h1>
      <p className="mt-0.5 text-sm text-neutral-600">{view.subtitle}</p>

      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-3">
        <label className="text-xs text-neutral-600">
          <span className="mb-1 block">Country</span>
          <select
            aria-label="Country"
            className={control}
            value={place.id}
            onChange={(e) => {
              setPlaceId(e.target.value);
              // From another country, open Australia on the view that matches the rest.
              if (placeId !== spec.places[0].id) setViewId("world");
            }}
          >
            {spec.places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-neutral-600">
          <span className="mb-1 block">View</span>
          <select
            aria-label="View"
            className={control}
            value={view.id}
            onChange={(e) => {
              setViewId(e.target.value);
              setChosen(null);
            }}
          >
            {place.views.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        {view.units.length > 1 && (
          <label className="text-xs text-neutral-600">
            <span className="mb-1 block">Measure</span>
            <select aria-label="Measure" className={control} value={measure.key} onChange={(e) => setUnitKey(e.target.value)}>
              {view.units.map((u) => (
                <option key={u.key} value={u.key}>
                  {u.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {money && (
          <label className="flex cursor-pointer items-center gap-2 py-2 text-sm">
            <input
              type="checkbox"
              checked={unit !== measure}
              onChange={(e) => {
                setAdjusted(e.target.checked);
                // A share of GDP has no prices in it, so ticking this there means money.
                if (e.target.checked && !measure.real) setUnitKey(money.key);
              }}
            />
            Adjust for inflation
          </label>
        )}
        {canShade && (
          <label className="flex cursor-pointer items-center gap-2 py-2 text-sm">
            <input type="checkbox" checked={byParty} onChange={(e) => setByParty(e.target.checked)} />
            Colour background by party in office
          </label>
        )}
      </div>
      {office && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600" data-testid="office-key">
          {office.sides.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className="size-3 border-b-4" style={{ background: s.fill, borderColor: s.strip }} />
              {s.label}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-x-8 gap-y-4 lg:flex-row">
        <Plot view={drawn} unit={unit} index={index} office={office} onIndex={(i) => setChosen(years[i])} />
        <Reading
          view={view}
          unit={unit}
          index={index}
          office={office}
          hidden={hidden}
          onToggle={(key) =>
            setHidden((h) => {
              const next = new Set(h);
              if (!next.delete(key)) next.add(key);
              return next;
            })
          }
        />
      </div>
      <Figures view={view} unit={unit} />

      <div className="mt-5 border-t border-neutral-200 pt-3 text-xs leading-relaxed text-neutral-600" data-testid="sources">
        {office && (
          <p>
            Party in office:{" "}
            <a href={office.source.url} className="underline" target="_blank" rel="noreferrer">
              {office.source.name}
            </a>
            . {office.note} The background changes on the day each government took office, so a column is split at that point in its calendar year.
          </p>
        )}
        {unit.note && <p>{unit.note}</p>}
        {view.data.sources.map((s) => (
          <p key={s.name + s.code}>
            Source:{" "}
            <a href={s.url!} className="underline" target="_blank" rel="noreferrer">
              {s.name}
            </a>
            {" · "}
            {s.code}
            {s.years && ` · ${yearRanges(s.years)}`}
            {s.lastUpdated && ` · Last updated ${s.lastUpdated}`}
            {" · "}Retrieved {s.retrieved}
          </p>
        ))}
        {view.notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
        {place.report && (
          <p>
            <a href={place.report.url} className="underline" target="_blank" rel="noreferrer">
              {place.report.label}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}

"use client";

import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import type { ChartSpec } from "@/lib/chart-spec";
import { countryName } from "@/lib/countries";
import type { Dataset } from "@/lib/dataset";
import { ANY_SIZE, GDP_STEPS, POPULATION_STEPS, describeSize, eligibleCountries, hasSize, sizes } from "@/lib/country-size";
import { yearRanges } from "@/lib/format";
import { byPeak, canShow, createRace, standings } from "@/lib/race/frame";
import { chartHeight } from "@/lib/race/paint";
import { RacePlayer } from "@/lib/race/player";
import { FILL, PIN_TONES } from "@/lib/race/theme";
import { CountryPanel } from "./CountryPanel";
import { DataTable } from "./DataTable";
import { GifButton } from "./GifButton";
import { Playback } from "./Playback";
import { SourceNotes } from "./SourceNotes";
import { Tooltip } from "./Tooltip";
import { UploadPanel } from "./UploadPanel";
import { control } from "./styles";

const ROWS = [10, 15, 20, 30];
const DEFAULT_SPEED = 3;

interface Hover {
  code: string;
  x: number;
  y: number;
  /** Opened by a click or tap, so it stays until dismissed. */
  held: boolean;
}

export function RaceChart({ spec, active }: { spec: ChartSpec; active: boolean }) {
  const [source, setSource] = useState(0);
  const [upload, setUpload] = useState<{ data: Dataset; replace: boolean } | null>(null);
  const [pins, setPins] = useState(spec.defaultPins);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [size, setSize] = useState(ANY_SIZE);
  const [topN, setTopN] = useState(15);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);

  const dataset = useMemo(() => {
    const base = spec.datasets[source];
    if (!upload) return base;
    return upload.replace || !spec.upload ? upload.data : spec.upload.merge(base, upload.data);
  }, [spec, source, upload]);
  const series = useMemo(() => spec.series.map((s) => s.key), [spec]);
  const eligible = useMemo(() => eligibleCountries(size), [size]);
  const race = useMemo(
    () => createRace({ dataset, series, topN, pins, hidden, eligible }),
    [dataset, series, topN, pins, hidden, eligible],
  );
  const everyCountry = useMemo(() => byPeak(dataset, series), [dataset, series]);
  const countries = useMemo(
    () => everyCountry.filter((c) => canShow({ pins, eligible, hidden: new Set() }, c.code)),
    [everyCountry, pins, eligible],
  );
  const [year, setYear] = useState(race.years[0]);
  const table = useMemo(() => standings(dataset, series, year), [dataset, series, year]);

  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<RacePlayer | null>(null);
  const initial = useRef(race);
  useEffect(() => {
    const p = new RacePlayer(canvas.current!, initial.current, spec, {
      onYear: setYear,
      onPlaying: setPlaying,
    });
    p.setSpeed(DEFAULT_SPEED);
    player.current = p;
    return () => p.destroy();
  }, [spec]);
  useEffect(() => player.current?.setRace(race), [race]);
  useEffect(() => player.current?.setSpeed(speed), [speed]);
  useEffect(() => {
    if (!active) player.current?.pause();
  }, [active]);

  const setVisible = (code: string, visible: boolean) => {
    const next = new Set(hidden);
    if (visible) next.delete(code);
    else next.add(code);
    setHidden(next);
    if (!visible && hover?.code === code) setHover(null);
  };
  const setPin = (slot: 0 | 1, code: string) => {
    const other = pins[1 - slot];
    const next: [string, string] = [...pins];
    // Choosing the other slot's country swaps the two.
    if (code === other) next[1 - slot] = pins[slot];
    next[slot] = code;
    setPins(next);
    if (hidden.has(code)) setVisible(code, true);
  };

  const locate = (e: PointerEvent) => {
    const box = canvas.current!.getBoundingClientRect();
    const code = player.current?.hit(e.clientY - box.top) ?? null;
    return code && { code, x: e.clientX - box.left, y: e.clientY - box.top };
  };

  const options = useMemo(
    () => {
      const known = new Set(everyCountry.map((c) => c.code));
      return [...everyCountry, ...pins.filter((c) => !known.has(c)).map((code) => ({ code, name: countryName(code) }))].sort(
        (a, b) => a.name.localeCompare(b.name),
      );
    },
    [everyCountry, pins],
  );
  const missing = countries.filter((c) => !table.some((r) => r.code === c.code));
  const listed = new Set(countries.map((c) => c.code));
  const sizeNote = describeSize(size, pins);
  const unsized = sizeNote ? everyCountry.filter((c) => !hasSize(c.code, size) && !pins.includes(c.code)) : [];
  const allHidden = countries.every((c) => hidden.has(c.code));

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{spec.title}</h1>
          <p className="mt-0.5 text-sm text-neutral-600">{spec.subtitle}</p>
        </div>
        <GifButton spec={spec} race={race} speed={speed} note={sizeNote} fontFrom={canvas} />
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-3">
        {PIN_TONES.map((tone, i) => (
          <label key={tone} className="text-xs text-neutral-600">
            <span className="mb-1 flex items-center gap-1.5">
              <span className="flex">
                {spec.series.map((s, n) => (
                  <span key={s.key} className="h-3 w-3" style={{ background: FILL[tone][n] }} />
                ))}
              </span>
              Compare {i + 1}
            </span>
            <select aria-label={`Compare ${i + 1}`} className={`${control} w-44`} value={pins[i]} onChange={(e) => setPin(i as 0 | 1, e.target.value)}>
              {options.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="text-xs text-neutral-600">
          <span className="mb-1 block">Show</span>
          <select aria-label="Show" className={control} value={topN} onChange={(e) => setTopN(Number(e.target.value))}>
            {ROWS.map((n) => (
              <option key={n} value={n}>
                Top {n}
              </option>
            ))}
          </select>
        </label>
        {(
          [
            ["Population", "population", POPULATION_STEPS],
            ["Economy (GDP)", "gdp", GDP_STEPS],
          ] as const
        ).map(([label, key, steps]) => (
          <label key={key} className="text-xs text-neutral-600">
            <span className="mb-1 block">{label}</span>
            <select
              aria-label={label}
              className={control}
              value={size[key]}
              onChange={(e) => setSize({ ...size, [key]: Number(e.target.value) })}
            >
              {steps.map(([min, text]) => (
                <option key={min} value={min}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
        {spec.datasets.length > 1 && (
          <label className="text-xs text-neutral-600">
            <span className="mb-1 block">Source</span>
            <select aria-label="Source" className={control} value={source} onChange={(e) => setSource(Number(e.target.value))}>
              {spec.datasets.map((d, i) => (
                <option key={d.id} value={i}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {spec.series.length > 1 && (
        <ul className="mt-4 flex gap-2 text-xs text-neutral-600" aria-label="Legend">
          {spec.series.map((s, i) => (
            <li key={s.key} className="flex items-center gap-1.5">
              {(["context", ...PIN_TONES] as const).map((tone) => (
                <span key={tone} className="h-3 w-3" style={{ background: FILL[tone][i] }} />
              ))}
              {s.label}
              {i < spec.series.length - 1 && <span aria-hidden className="pl-0.5">/</span>}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <div
            className="relative"
            style={{ minHeight: chartHeight(race.rows, 0) }}
            onPointerLeave={() => setHover((h) => (h?.held ? h : null))}
          >
            <canvas
              ref={canvas}
              role="img"
              aria-label={`${spec.title}, ${year}. The same figures are in the table below.`}
              className="block"
              onPointerMove={(e) => {
                if (e.pointerType !== "touch" && !hover?.held) {
                  const at = locate(e);
                  setHover(at ? { ...at, held: false } : null);
                }
              }}
              onPointerUp={(e) => {
                const at = locate(e);
                setHover(at && !(hover?.held && hover.code === at.code) ? { ...at, held: true } : null);
              }}
            />
            {allHidden && (
              <p className="absolute inset-0 grid place-items-center text-sm text-neutral-600">
                Every country is switched off.
              </p>
            )}
            {hover && (
              <Tooltip
                {...hover}
                spec={spec}
                dataset={dataset}
                year={year}
                rank={table.find((r) => r.code === hover.code)?.rank ?? null}
                of={table.length}
                onHide={() => setVisible(hover.code, false)}
                onClose={() => setHover(null)}
              />
            )}
          </div>

          <Playback
            year={year}
            years={race.years}
            playing={playing}
            speed={speed}
            onToggle={() => (playing ? player.current?.pause() : player.current?.play())}
            onReset={() => {
              player.current?.pause();
              player.current?.seek(race.years[0]);
            }}
            onSeek={(y) => {
              player.current?.pause();
              player.current?.seek(y);
            }}
            onSpeed={setSpeed}
          />
        </div>

        <CountryPanel
          countries={countries}
          total={everyCountry.length}
          hidden={hidden}
          pins={pins}
          formatValue={spec.formatValue}
          onToggle={setVisible}
          onAll={(visible) => setHidden(new Set(visible ? [] : everyCountry.map((c) => c.code)))}
        />
      </div>

      <SourceNotes
        dataset={dataset}
        race={race}
        extraSources={sizeNote ? sizes.sources : []}
        extraNotes={[
          ...(sizeNote ? [`${sizeNote}.`] : []),
          ...(unsized.length
            ? [`Left out for lack of a ${sizes.years[0]} size figure: ${unsized.map((c) => c.name).join(", ")}.`]
            : []),
        ]}
      />

      {missing.length > 0 && (
        <details className="mt-3 text-xs text-neutral-600">
          <summary className="cursor-pointer">
            N/A in {year}: {missing.length} {missing.length === 1 ? "country" : "countries"}
          </summary>
          <p className="mt-1 leading-relaxed">
            {missing
              .map((c) => c.name)
              .sort((a, b) => a.localeCompare(b))
              .join(", ")}
          </p>
        </details>
      )}
      <DataTable spec={spec} rows={table.filter((r) => listed.has(r.code))} year={year} />

      {spec.upload && (
        <UploadPanel
          spec={spec.upload}
          current={
            upload && {
              name: upload.data.label,
              years: yearRanges(upload.data.years),
              countries: byPeak(upload.data, series).length,
              replace: upload.replace,
            }
          }
          onLoad={(data) => setUpload({ data, replace: upload?.replace ?? false })}
          onReplace={(replace) => setUpload((u) => u && { ...u, replace })}
          onRemove={() => setUpload(null)}
        />
      )}
    </section>
  );
}

import { FIRST_YEAR, LAST_YEAR, TIMELINE } from "@/lib/dataset";
import { button, control } from "./styles";

const SPEEDS = [0.5, 1, 2, 3, 6];

interface Props {
  year: number;
  years: number[];
  playing: boolean;
  speed: number;
  onToggle(): void;
  onReset(): void;
  onSeek(year: number): void;
  onSpeed(yearsPerSecond: number): void;
}

export function Playback({ year, years, playing, speed, onToggle, onReset, onSeek, onSpeed }: Props) {
  const seek = (to: number) => {
    // Step over years without data in the direction of travel.
    const ahead = to > year ? years.find((y) => y >= to) : years.findLast((y) => y <= to);
    onSeek(ahead ?? (to > year ? years.at(-1)! : years[0]));
  };
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" className={`${button} w-24 justify-center`} onClick={onToggle}>
        <svg viewBox="0 0 12 12" className="h-3 w-3 fill-current" aria-hidden>
          {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
        </svg>
        {playing ? "Pause" : "Play"}
      </button>
      <button type="button" className={button} onClick={onReset}>
        Reset
      </button>
      <label className="flex items-center gap-1.5 text-xs text-neutral-600">
        Speed
        <select aria-label="Speed" className={control} value={speed} onChange={(e) => onSpeed(Number(e.target.value))}>
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s} {s === 1 ? "year" : "years"}/s
            </option>
          ))}
        </select>
      </label>
      <div className="min-w-56 flex-1 basis-64">
        <input
          type="range"
          aria-label="Year"
          min={FIRST_YEAR}
          max={LAST_YEAR}
          step={1}
          value={year}
          onChange={(e) => seek(Number(e.target.value))}
          className="block w-full accent-neutral-800"
        />
        <div className="flex justify-between px-2 text-[10px] tabular-nums" aria-hidden>
          {TIMELINE.map((y) => (
            <span
              key={y}
              title={years.includes(y) ? undefined : `${y}: no data`}
              className={`w-0 text-center ${years.includes(y) ? "text-neutral-600" : "text-neutral-300"} ${y === year ? "font-bold" : ""}`}
            >
              <span className="-ml-3 inline-block w-6">{y % 5 === 0 || y === LAST_YEAR || y === year ? (y === LAST_YEAR - 1 ? "·" : y) : "·"}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

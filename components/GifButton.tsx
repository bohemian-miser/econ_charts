import { type RefObject, useEffect, useRef, useState } from "react";
import type { ChartSpec } from "@/lib/chart-spec";
import type { Race } from "@/lib/race/frame";
import { renderGif } from "@/lib/race/gif";
import { credits } from "./SourceNotes";
import { button } from "./styles";

interface Props {
  spec: ChartSpec;
  race: Race;
  speed: number;
  /** Describes the filters in use, printed under the chart. */
  note: string | null;
  /** Element whose font the GIF should use. */
  fontFrom: RefObject<HTMLElement | null>;
}

export function GifButton({ spec, race, speed, note, fontFrom }: Props) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);

  const make = async () => {
    const abort = new AbortController();
    job.current = abort;
    setError(null);
    setProgress(0);
    try {
      const blob = await renderGif({
        spec,
        race,
        credits: [...credits(race.settings.dataset), ...(note ? [note] : [])],
        font: getComputedStyle(fontFrom.current!).fontFamily,
        yearsPerSecond: speed,
        onProgress: setProgress,
        signal: abort.signal,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${spec.id}-${race.years[0]}-${race.years.at(-1)}.gif`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      if (!abort.signal.aborted) setError(e instanceof Error ? e.message : "Couldn't make the GIF.");
    }
    setProgress(null);
  };

  return (
    <div className="text-right">
      {progress === null ? (
        <button type="button" className={button} onClick={make}>
          Make GIF
        </button>
      ) : (
        <button type="button" className={`${button} tabular-nums`} onClick={() => job.current?.abort()}>
          Making GIF {Math.round(progress * 100)}% · Cancel
        </button>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

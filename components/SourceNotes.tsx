import { type Dataset, type Source, TIMELINE } from "@/lib/dataset";
import { yearRanges } from "@/lib/format";
import type { Race } from "@/lib/race/frame";

/** Years the timeline covers but the source doesn't. */
const gapNote = (race: Race) => {
  const gaps = TIMELINE.filter((y) => !race.years.includes(y));
  return gaps.length ? `No data for ${yearRanges(gaps)}.` : null;
};

const mixNote = (d: Dataset) =>
  d.sources.some((s) => s.years && s.years.length < d.years.length)
    ? "Years come from different publications, whose methods differ, so a jump between them may not be a real change."
    : null;

export function credits(d: Dataset): string[] {
  return d.sources.map((s) => {
    const span = s.years && s.years.length < d.years.length ? ` for ${yearRanges(s.years)}` : "";
    return `Source: ${s.name} (${s.code})${span}, last updated ${s.lastUpdated}`;
  });
}

interface Props {
  dataset: Dataset;
  race: Race;
  /** Sources behind the filters in use, and what those filters left out. */
  extraSources: Source[];
  extraNotes: string[];
}

export function SourceNotes({ dataset, race, extraSources, extraNotes }: Props) {
  const notes = [...extraNotes, gapNote(race), mixNote(dataset), ...dataset.notes].filter((n) => n !== null);
  return (
    <div className="mt-5 border-t border-neutral-200 pt-3 text-xs leading-relaxed text-neutral-600" data-testid="sources">
      {[...dataset.sources, ...extraSources].map((s) => (
        <p key={s.name + s.code}>
          Source:{" "}
          {s.url ? (
            <a href={s.url} className="underline" target="_blank" rel="noreferrer">
              {s.name}
            </a>
          ) : (
            s.name
          )}
          {" · "}
          <span className="font-mono">{s.code}</span>
          {s.years && s.years.length < dataset.years.length && ` · ${yearRanges(s.years)}`}
          {" · "}Last updated {s.lastUpdated}
          {" · "}Retrieved {s.retrieved}
        </p>
      ))}
      {notes.map((n) => (
        <p key={n}>{n}</p>
      ))}
    </div>
  );
}

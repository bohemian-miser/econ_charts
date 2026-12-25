import { type DragEvent, useState } from "react";
import type { UploadSpec } from "@/lib/chart-spec";
import { type Dataset, FIRST_YEAR, LAST_YEAR } from "@/lib/dataset";
import { button, control } from "./styles";

interface Props {
  spec: UploadSpec;
  current: { name: string; years: string; countries: number; replace: boolean } | null;
  onLoad(data: Dataset): void;
  onReplace(replace: boolean): void;
  onRemove(): void;
}

export function UploadPanel({ spec, current, onLoad, onReplace, onRemove }: Props) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pending, setPending] = useState<{ text: string; name: string } | null>(null);
  const [year, setYear] = useState(LAST_YEAR - 1);

  const read = (text: string, name: string, forYear?: number) => {
    setError(null);
    setSkipped([]);
    setPending(null);
    try {
      const result = spec.read(text, name, forYear);
      if (result.kind === "needs-year") return setPending({ text, name });
      setSkipped(result.skipped);
      onLoad(result.dataset);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
    }
  };
  const take = async (file: File | undefined) => {
    if (file) read(await file.text(), file.name);
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void take(e.dataTransfer.files[0]);
  };

  return (
    <div className="mt-5 border-t border-neutral-200 pt-4 text-sm">
      <h2 className="font-semibold">Add a wealth report table</h2>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`relative mt-2 block cursor-pointer rounded-lg border border-dashed px-4 py-5 text-center focus-within:outline-2 ${over ? "border-neutral-900 bg-neutral-100" : "border-neutral-300 hover:border-neutral-500"}`}
      >
        <input
          type="file"
          accept=".csv,.tsv,.txt,.json"
          className="sr-only"
          onChange={(e) => {
            void take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <span className="font-medium">Drop a file here, or choose one</span>
        <span className="mx-auto mt-1 block max-w-xl text-xs text-neutral-600">{spec.hint}</span>
        <code className="mt-2 block text-xs text-neutral-600">{spec.example}</code>
      </label>
      <p className="mt-1 text-xs text-neutral-600">The file is read in your browser and isn&apos;t sent anywhere.</p>

      {pending && (
        <form
          className="mt-3 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            read(pending.text, pending.name, year);
          }}
        >
          <label className="flex items-center gap-2">
            {pending.name} has no year column. Which year-end does it cover?
            <input
              type="number"
              required
              min={FIRST_YEAR}
              max={LAST_YEAR}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={`${control} w-24`}
            />
          </label>
          <button className={button}>Load</button>
        </form>
      )}
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      {current && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2" data-testid="upload-status">
          <span>
            Loaded {current.name}: {current.countries} {current.countries === 1 ? "country" : "countries"}, {current.years}
          </span>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={current.replace} onChange={(e) => onReplace(e.target.checked)} />
            Show only this file
          </label>
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => {
              setSkipped([]);
              onRemove();
            }}
          >
            Remove
          </button>
        </div>
      )}
      {skipped.length > 0 && (
        <details open className="mt-2 text-xs text-neutral-600">
          <summary>{skipped.length} left out</summary>
          <ul className="mt-1 max-h-40 list-disc overflow-auto pl-5">
            {skipped.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

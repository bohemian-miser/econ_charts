import { GIFEncoder, applyPalette, quantize } from "gifenc";
import type { ChartSpec } from "../chart-spec";
import type { Race } from "./frame";
import { type PosterOptions, chartHeight, paintPoster, posterHeight, posterWidth } from "./paint";
import { FILL, INK } from "./theme";

const CHART_WIDTH = 912;
const HOLD_FIRST_MS = 700;
const HOLD_LAST_MS = 2500;
/** The last palette entry marks pixels unchanged since the previous frame. */
const UNCHANGED = 255;

export interface GifOptions {
  spec: ChartSpec;
  race: Race;
  credits: string[];
  font: string;
  yearsPerSecond: number;
  onProgress(fraction: number): void;
  signal: AbortSignal;
}

/** Frame delay in ms: smooth when the race is short, coarser when it would make a huge file. */
export const frameDelay = (steps: number, yearsPerSecond: number) =>
  steps / yearsPerSecond <= 12 ? 50 : 100;

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

/** The chart's own colours exactly, with the rest of the palette left for smoothed edges. */
function buildPalette(pixels: Uint8ClampedArray): Rgb[] {
  const exact = [...Object.values(INK), ...Object.values(FILL).flat()].map(rgb);
  // A near-duplicate could win the nearest-colour match and tint a flat area.
  const distinct = quantize(pixels, UNCHANGED - exact.length).filter((c) =>
    exact.every((e) => Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) > 10),
  );
  return [...exact, ...distinct.map(([r, g, b]): Rgb => [r, g, b])];
}

export async function renderGif(o: GifOptions): Promise<Blob> {
  await document.fonts.ready;
  const { pins } = o.race.settings;
  const topN = o.race.rows;
  const height = chartHeight(topN, CHART_WIDTH);
  const canvas = document.createElement("canvas");
  canvas.width = posterWidth(CHART_WIDTH);
  canvas.height = posterHeight(height, o.credits.length);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const poster: PosterOptions = {
    spec: o.spec,
    pins,
    credits: o.credits,
    font: o.font,
    topN,
    width: CHART_WIDTH,
    height,
    formatValue: o.spec.formatValue,
    formatTick: o.spec.formatTick,
  };
  const pixels = (position: number) => {
    paintPoster(ctx, o.race.at(position), poster);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  };

  // One palette for the whole animation, so colours don't flicker between frames.
  const end = o.race.years.length - 1;
  const samples = [0, 0.33, 0.66, 1].map((f) => pixels(f * end));
  const all = new Uint8ClampedArray(samples.reduce((n, s) => n + s.length, 0));
  samples.reduce((at, s) => (all.set(s, at), at + s.length), 0);
  const palette = buildPalette(all);
  const table = [...palette];
  while (table.length <= UNCHANGED) table.push([255, 255, 255]);

  const delay = frameDelay(end, o.yearsPerSecond);
  const count = Math.max(1, Math.round((end / o.yearsPerSecond) * (1000 / delay)));
  const gif = GIFEncoder();
  let previous: Uint8Array | null = null;
  for (let i = 0; i <= count; i++) {
    if (o.signal.aborted) throw new DOMException("Cancelled", "AbortError");
    const index = applyPalette(pixels((i / count) * end), palette);
    let out = index;
    if (previous) {
      out = new Uint8Array(index);
      for (let p = 0; p < out.length; p++) if (index[p] === previous[p]) out[p] = UNCHANGED;
    }
    gif.writeFrame(out, canvas.width, canvas.height, {
      palette: i ? undefined : table,
      delay: i === 0 ? HOLD_FIRST_MS : i === count ? HOLD_LAST_MS : delay,
      transparent: i > 0,
      transparentIndex: UNCHANGED,
      dispose: 1,
    });
    previous = index;
    o.onProgress((i + 1) / (count + 1));
    await new Promise((r) => setTimeout(r));
  }
  gif.finish();
  return new Blob([gif.bytes() as Uint8Array<ArrayBuffer>], { type: "image/gif" });
}

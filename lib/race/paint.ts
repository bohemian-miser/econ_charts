import type { ChartSpec } from "../chart-spec";
import { countryName } from "../countries";
import { formatEach } from "../format";
import { type Frame, type Row, slotCount } from "./frame";
import { FILL, INK } from "./theme";

export interface PaintOptions {
  width: number;
  height: number;
  font: string;
  topN: number;
  formatValue(v: number): string;
  formatTick(v: number): string;
}

export interface HitRow {
  code: string;
  top: number;
  bottom: number;
}

const AXIS_HEIGHT = 26;
const MAX_BAR = 24;

export const ordinal = (n: number) => {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${tail}`;
};

/** Canvas height that gives each row a comfortable band. */
export function chartHeight(topN: number, width: number) {
  const row = topN > 20 ? 23 : width < 640 ? 27 : 31;
  return Math.round(AXIS_HEIGHT + slotCount(topN) * row + 6);
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s && ctx.measureText(`${s}…`).width > max) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

/** Draw one frame into the box (0, 0, width, height) and return the row bounds for hit testing. */
export function paintRace(ctx: CanvasRenderingContext2D, frame: Frame, o: PaintOptions): HitRow[] {
  const { width: w, height: h } = o;
  const narrow = w < 640;
  const size = narrow ? 12 : 13;
  const font = (weight: number, px: number) => `${weight} ${px}px ${o.font}`;

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = INK.surface;
  ctx.fillRect(0, 0, w, h);

  const left = Math.min(Math.round(w * 0.32), 190);
  // Room for the longest label: "35.5% / 65,374.1%" when there are two series.
  const paired = frame.rows.some((r) => (r.actual?.length ?? 0) > 1);
  const right = paired ? (narrow ? 116 : 136) : narrow ? 62 : 84;
  const plotW = w - left - right;
  const pitch = (h - AXIS_HEIGHT - 6) / slotCount(o.topN);
  const barH = Math.min(MAX_BAR, pitch * 0.74);
  const x = (v: number) => left + ((v - frame.lo) / (frame.hi - frame.lo)) * plotW;
  const mid = (slot: number) => AXIS_HEIGHT + (slot + 0.5) * pitch;

  // Year
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK.watermark;
  const yearSize = Math.min(w * 0.36, h * 0.62);
  ctx.font = font(800, yearSize);
  ctx.fillText(String(frame.year), w / 2, AXIS_HEIGHT + (h - AXIS_HEIGHT) * 0.5);
  if (frame.projected) {
    ctx.font = font(700, yearSize * 0.13);
    ctx.fillText("projection", w / 2, AXIS_HEIGHT + (h - AXIS_HEIGHT) * 0.5 + yearSize * 0.46);
  }

  // Grid
  const minGap = narrow ? 44 : 56;
  let lastLabel = -Infinity;
  ctx.font = font(400, narrow ? 11 : 12);
  for (const t of [...frame.ticks].sort((a, b) => a.value - b.value)) {
    const px = Math.round(x(t.value)) + 0.5;
    if (px < left - 1 || px > left + plotW + 1) continue;
    ctx.globalAlpha = t.opacity;
    ctx.fillStyle = t.value === 0 ? INK.axis : INK.grid;
    ctx.fillRect(px - 0.5, AXIS_HEIGHT - 4, 1, h - AXIS_HEIGHT);
    if (px - lastLabel >= minGap) {
      ctx.fillStyle = INK.secondary;
      ctx.fillText(o.formatTick(t.value), px, AXIS_HEIGHT / 2 - 1);
      if (t.opacity > 0.5) lastLabel = px;
    }
  }
  ctx.globalAlpha = 1;

  // Divider
  if (frame.divider > 0) {
    const y = Math.round(AXIS_HEIGHT + (o.topN + 0.42) * pitch) + 0.5;
    const text = `Outside Top ${o.topN}`;
    ctx.globalAlpha = frame.divider;
    ctx.font = font(500, 11);
    ctx.textAlign = "left";
    ctx.fillStyle = INK.secondary;
    ctx.fillText(text, 0, y);
    ctx.strokeStyle = INK.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(ctx.measureText(text).width + 8, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // Bars; highlighted rows last, so that they pass in front.
  const order = [...frame.rows].sort((a, b) => Number(a.tone !== "context") - Number(b.tone !== "context"));
  const hits: HitRow[] = [];
  for (const row of order) {
    const y = mid(row.slot);
    if (row.opacity > 0.5) hits.push({ code: row.code, top: y - pitch / 2, bottom: y + pitch / 2 });
    ctx.globalAlpha = row.opacity;
    const end = paintBar(ctx, row, y, barH, x);

    const strong = row.tone !== "context";
    ctx.fillStyle = INK.primary;
    ctx.textAlign = "left";
    ctx.font = font(strong ? 700 : 400, size);
    ctx.fillText(row.actual === null ? "N/A" : formatEach(row.actual, o.formatValue), end + 7, y + 0.5);

    ctx.textAlign = "right";
    let edge = left - 9;
    if (row.outside && row.rank !== null) {
      const place = ordinal(row.rank);
      ctx.font = font(400, size - 1);
      ctx.fillStyle = INK.secondary;
      ctx.fillText(place, edge, y + 0.5);
      edge -= ctx.measureText(place).width + 6;
    }
    ctx.font = font(strong ? 700 : 400, size);
    ctx.fillStyle = INK.primary;
    ctx.fillText(fit(ctx, row.name, edge), edge, y + 0.5);
  }
  ctx.restore();
  return hits;
}

/** Draw a row's segments; negative values run left from zero. Returns the right-hand end. */
function paintBar(ctx: CanvasRenderingContext2D, row: Row, y: number, barH: number, x: (v: number) => number) {
  const zero = x(0);
  if (!row.values) return zero;
  const top = y - barH / 2;
  const fills = FILL[row.tone];
  let pos = 0;
  let neg = 0;
  let min = zero;
  let max = zero;
  row.values.forEach((v, i) => {
    const start = v >= 0 ? pos : neg;
    const stop = start + v;
    const isLast = !row.values!.slice(i + 1).some((n) => (v >= 0 ? n > 0 : n < 0));
    if (v >= 0) pos = stop;
    else neg = stop;
    const a = Math.min(x(start), x(stop));
    const b = Math.max(x(start), x(stop));
    min = Math.min(min, a);
    max = Math.max(max, b);
    // A sliver of surface separates stacked segments.
    const gap = start !== 0 && b - a > 3 ? 1.5 : 0;
    const r = isLast ? Math.min(4, b - a) : 0;
    ctx.fillStyle = fills[i];
    ctx.beginPath();
    if (v >= 0) ctx.roundRect(a + gap, top, b - a - gap, barH, [0, r, r, 0]);
    else ctx.roundRect(a, top, b - a - gap, barH, [r, 0, 0, r]);
    ctx.fill();
  });
  if (row.tone !== "context" && max - min > 0.5) {
    ctx.strokeStyle = INK.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(min, top, max - min, barH, [neg < 0 ? 4 : 0, pos > 0 ? 4 : 0, pos > 0 ? 4 : 0, neg < 0 ? 4 : 0]);
    ctx.stroke();
  }
  return max;
}

export interface PosterOptions extends PaintOptions {
  spec: ChartSpec;
  pins: readonly [string, string];
  /** Source lines printed under the chart. */
  credits: string[];
}

const HEADER = 92;
const PAD = 24;
const CREDIT_LINE = 16;

export const posterHeight = (chart: number, credits: number) =>
  HEADER + chart + 14 + credits * CREDIT_LINE + PAD - 6;

/** A frame with its title, legend and sources, for export. `width` and `height` are the chart's own. */
export function paintPoster(ctx: CanvasRenderingContext2D, frame: Frame, o: PosterOptions) {
  const full = o.width + PAD * 2;
  ctx.fillStyle = INK.surface;
  ctx.fillRect(0, 0, full, posterHeight(o.height, o.credits.length));
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK.primary;
  ctx.font = `700 22px ${o.font}`;
  ctx.fillText(o.spec.title, PAD, 30);

  ctx.font = `400 13px ${o.font}`;
  let at = PAD;
  const entry = (fills: string[], text: string, gap = 24) => {
    for (const f of fills) {
      ctx.fillStyle = f;
      ctx.fillRect(at, 56, 12, 12);
      at += 14;
    }
    ctx.fillStyle = INK.secondary;
    ctx.fillText(text, at + 4, 62.5);
    at += ctx.measureText(text).width + 4 + gap;
  };
  const n = o.spec.series.length;
  o.spec.series.forEach((s, i) => {
    // The slash matches the one between each bar's figures.
    const more = i < n - 1;
    entry([FILL.context[i]], more ? `${s.label}  /` : s.label, more ? 6 : 24);
  });
  entry(FILL.pinA.slice(0, n), countryName(o.pins[0]));
  entry(FILL.pinB.slice(0, n), countryName(o.pins[1]));

  ctx.save();
  ctx.translate(PAD, HEADER);
  paintRace(ctx, frame, o);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK.secondary;
  ctx.font = `400 11px ${o.font}`;
  o.credits.forEach((c, i) =>
    ctx.fillText(fit(ctx, c, o.width), PAD, HEADER + o.height + 18 + i * CREDIT_LINE),
  );
}
export const posterWidth = (chart: number) => chart + PAD * 2;

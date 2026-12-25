import { type Frame, type Race, blend } from "./frame";
import { type HitRow, type PaintOptions, chartHeight, paintRace } from "./paint";

const SETTLE_MS = 350;

export interface PlayerEvents {
  onYear(year: number): void;
  onPlaying(playing: boolean): void;
}

/** Runs a race on a canvas. Knows nothing about React. */
export class RacePlayer {
  private race: Race;
  private position = 0;
  private playing = false;
  private speed = 1;
  private raf = 0;
  private last = 0;
  private drawn: Frame | null = null;
  /** A change of settings or a jump eases from what was on screen. */
  private settle: { from: Frame; start: number } | null = null;
  private hits: HitRow[] = [];
  private year = NaN;
  private observer: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    race: Race,
    private format: Pick<PaintOptions, "formatValue" | "formatTick">,
    private events: PlayerEvents,
  ) {
    this.race = race;
    this.observer = new ResizeObserver(() => this.draw());
    this.observer.observe(canvas.parentElement!);
    document.fonts.ready.then(() => this.draw());
    this.draw();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
  }

  setRace(race: Race) {
    if (race === this.race) return;
    const year = this.race.years[Math.round(this.position)];
    const moving = this.playing ? this.position % 1 : 0;
    this.race = race;
    this.position = Math.min(this.nearest(year) + moving, race.years.length - 1);
    this.ease();
  }

  setSpeed(yearsPerSecond: number) {
    this.speed = yearsPerSecond;
  }

  play() {
    if (this.playing) return;
    if (this.position >= this.race.years.length - 1) this.position = 0;
    this.playing = true;
    this.last = performance.now();
    this.events.onPlaying(true);
    this.request();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    this.events.onPlaying(false);
    // Come to rest on a year that has data, not between two.
    this.position = Math.round(this.position);
    this.ease();
  }

  seek(year: number) {
    this.position = this.nearest(year);
    this.ease();
  }

  /** The country whose row is at this height on the canvas. */
  hit(y: number): string | null {
    return this.hits.findLast((r) => y >= r.top && y < r.bottom)?.code ?? null;
  }

  private nearest(year: number) {
    let best = 0;
    this.race.years.forEach((y, i) => {
      if (Math.abs(y - year) < Math.abs(this.race.years[best] - year)) best = i;
    });
    return best;
  }

  private ease() {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (this.drawn && !reduced) this.settle = { from: this.drawn, start: performance.now() };
    this.request();
  }

  private request() {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    if (this.playing) {
      const end = this.race.years.length - 1;
      // Cap the step so a background tab doesn't skip years on return.
      this.position += (Math.min(Math.max(now - this.last, 0), 100) / 1000) * this.speed;
      if (this.position >= end) {
        this.position = end;
        this.playing = false;
        this.events.onPlaying(false);
      }
    }
    this.last = now;
    this.draw(now);
    if (this.playing || this.settle) this.request();
  };

  private draw(now = performance.now()) {
    const width = this.canvas.parentElement!.clientWidth;
    if (!width) return;
    let frame = this.race.at(this.position);
    if (this.settle) {
      const p = (now - this.settle.start) / SETTLE_MS;
      if (p >= 1) this.settle = null;
      else frame = blend(this.settle.from, frame, Math.max(p, 0.001));
    }

    const { topN } = this.race.settings;
    const height = chartHeight(topN, width);
    const dpr = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
    }
    const ctx = this.canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.hits = paintRace(ctx, frame, {
      ...this.format,
      width,
      height,
      topN,
      font: getComputedStyle(this.canvas).fontFamily,
    });
    this.drawn = frame;

    const year = this.race.years[Math.round(this.position)];
    if (year !== this.year) {
      this.year = year;
      this.events.onYear(year);
    }
  }
}

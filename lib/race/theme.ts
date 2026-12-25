export type Tone = "context" | "pinA" | "pinB";

/** Fills per tone, one for each stacked series. */
export const FILL: Record<Tone, [string, string]> = {
  context: ["#7fa3cc", "#e3b968"],
  pinA: ["#d9600a", "#f7a35c"],
  pinB: ["#173f7a", "#5b8fd6"],
};

export const INK = {
  surface: "#ffffff",
  primary: "#191919",
  secondary: "#666666",
  grid: "#e7e7e7",
  axis: "#c2c2c2",
  outline: "#111827",
  watermark: "#eff0f2",
};

export const PIN_TONES = ["pinA", "pinB"] as const;

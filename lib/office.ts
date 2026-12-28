export type Side = "labor" | "other";

export const SIDES: { side: Side; label: string; fill: string; strip: string }[] = [
  { side: "labor", label: "Labor", fill: "#fbdcdc", strip: "#c62828" },
  { side: "other", label: "Coalition and earlier non-Labor parties", fill: "#d9e6fa", strip: "#1f5fbf" },
];

/** Federal changes of government, by the date the new ministry took office. */
export const GOVERNMENTS: { from: string; side: Side; party: string }[] = [
  { from: "1910-04-29", side: "labor", party: "Labor" },
  { from: "1913-06-24", side: "other", party: "Commonwealth Liberal" },
  { from: "1914-09-17", side: "labor", party: "Labor" },
  { from: "1916-11-14", side: "other", party: "National Labor" },
  { from: "1917-02-17", side: "other", party: "Nationalist" },
  { from: "1923-02-09", side: "other", party: "Nationalist–Country" },
  { from: "1929-10-22", side: "labor", party: "Labor" },
  { from: "1932-01-06", side: "other", party: "United Australia" },
  { from: "1941-10-07", side: "labor", party: "Labor" },
  { from: "1949-12-19", side: "other", party: "Coalition" },
  { from: "1972-12-05", side: "labor", party: "Labor" },
  { from: "1975-11-11", side: "other", party: "Coalition" },
  { from: "1983-03-11", side: "labor", party: "Labor" },
  { from: "1996-03-11", side: "other", party: "Coalition" },
  { from: "2007-12-03", side: "labor", party: "Labor" },
  { from: "2013-09-18", side: "other", party: "Coalition" },
  { from: "2022-05-23", side: "labor", party: "Labor" },
];

export const OFFICE_SOURCE = {
  name: "List of Australian ministries, Wikipedia",
  url: "https://en.wikipedia.org/wiki/List_of_Australian_ministries",
};

export const inOffice = (year: number) => GOVERNMENTS.findLast((g) => g.from <= `${year}-06-30`);

/** Bands need one column per year, in order. */
export const hasTimeline = (years: number[]) => years.length > 1 && years.every((y, i) => i === 0 || y === years[i - 1] + 1);

/** Spells in office, in columns from the left edge. A column is the year to 30 June. */
export function officeBands(years: number[]) {
  const first = years[0];
  const at = (date: string) => {
    const t = Date.parse(date);
    const y = Number(date.slice(0, 4));
    const end = date > `${y}-06-30` ? y + 1 : y;
    const start = Date.UTC(end - 1, 6, 1);
    return end - first + (t - start) / (Date.UTC(end, 6, 1) - start);
  };
  const bands: { side: Side; from: number; to: number }[] = [];
  GOVERNMENTS.forEach((g, i) => {
    const next = GOVERNMENTS[i + 1];
    const from = Math.max(0, at(g.from));
    const to = Math.min(years.length, next ? at(next.from) : Infinity);
    if (to <= from) return;
    const last = bands.at(-1);
    if (last?.side === g.side) last.to = to;
    else bands.push({ side: g.side, from, to });
  });
  return bands;
}

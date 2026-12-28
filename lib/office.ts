/** Which party governed when. Dates are when each new government took office. */

export interface Side {
  key: string;
  label: string;
  /** Behind the chart. */
  fill: string;
  /** Along its foot, and in the key. */
  strip: string;
}

export interface Office {
  /** "In office federally" */
  label: string;
  sides: Side[];
  governments: { from: string; side: string; party: string }[];
  source: { name: string; url: string };
  note?: string;
}

const RED = { fill: "#fbdcdc", strip: "#c62828" };
const BLUE = { fill: "#d9e6fa", strip: "#1f5fbf" };

export const OFFICES: Record<string, Office> = {
  AUS: {
    label: "In office federally",
    sides: [
      { key: "labor", label: "Labor", ...RED },
      { key: "other", label: "Coalition and earlier non-Labor parties", ...BLUE },
    ],
    governments: [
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
    ],
    source: { name: "List of Australian ministries, Wikipedia", url: "https://en.wikipedia.org/wiki/List_of_Australian_ministries" },
    note: "Federal government only.",
  },
  NZL: {
    label: "In office",
    sides: [
      { key: "labour", label: "Labour", ...RED },
      { key: "national", label: "National", ...BLUE },
    ],
    governments: [
      { from: "2008-11-19", side: "national", party: "National" },
      { from: "2017-10-26", side: "labour", party: "Labour" },
      { from: "2023-11-27", side: "national", party: "National" },
    ],
    source: {
      name: "New Zealand Parliament",
      url: "https://www3.parliament.nz/en/visit-and-learn/mps-and-parliaments-1854-onwards/prime-ministers-of-new-zealand-since-1856/",
    },
    note: "The party of the prime minister. Most governments here had partners.",
  },
  GBR: {
    label: "In office",
    sides: [
      { key: "labour", label: "Labour", ...RED },
      { key: "conservative", label: "Conservative", ...BLUE },
    ],
    governments: [
      { from: "1979-05-04", side: "conservative", party: "Conservative" },
      { from: "1997-05-02", side: "labour", party: "Labour" },
      { from: "2010-05-11", side: "conservative", party: "Conservative" },
      { from: "2024-07-05", side: "labour", party: "Labour" },
    ],
    source: { name: "GOV.UK, past prime ministers", url: "https://www.gov.uk/government/history/past-prime-ministers" },
    note: "The party of the prime minister. The Liberal Democrats were in coalition with the Conservatives from 2010 to 2015.",
  },
  USA: {
    label: "President's party",
    sides: [
      { key: "democratic", label: "Democratic president", ...BLUE },
      { key: "republican", label: "Republican president", ...RED },
    ],
    governments: [
      { from: "1969-01-20", side: "republican", party: "Republican" },
      { from: "1977-01-20", side: "democratic", party: "Democratic" },
      { from: "1981-01-20", side: "republican", party: "Republican" },
      { from: "1993-01-20", side: "democratic", party: "Democratic" },
      { from: "2001-01-20", side: "republican", party: "Republican" },
      { from: "2009-01-20", side: "democratic", party: "Democratic" },
      { from: "2017-01-20", side: "republican", party: "Republican" },
      { from: "2021-01-20", side: "democratic", party: "Democratic" },
      { from: "2025-01-20", side: "republican", party: "Republican" },
    ],
    source: { name: "Joint Congressional Committee on Inaugural Ceremonies", url: "https://www.inaugural.senate.gov/past-inaugural-ceremonies/" },
    note: "Congress was often controlled by the other party. In the US, red is the Republican colour.",
  },
  CAN: {
    label: "In office federally",
    sides: [
      { key: "liberal", label: "Liberal", ...RED },
      { key: "conservative", label: "Conservative and Progressive Conservative", ...BLUE },
    ],
    governments: [
      { from: "1984-09-17", side: "conservative", party: "Progressive Conservative" },
      { from: "1993-11-04", side: "liberal", party: "Liberal" },
      { from: "2006-02-06", side: "conservative", party: "Conservative" },
      { from: "2015-11-04", side: "liberal", party: "Liberal" },
    ],
    source: {
      name: "List of prime ministers of Canada, Wikipedia",
      url: "https://en.wikipedia.org/wiki/List_of_prime_ministers_of_Canada_by_time_in_office",
    },
    note: "Federal government only.",
  },
  NOR: {
    label: "Led by",
    sides: [
      { key: "labour", label: "Labour-led", ...RED },
      { key: "other", label: "Led by the Conservatives or Christian Democrats", ...BLUE },
    ],
    governments: [
      { from: "1990-11-03", side: "labour", party: "Labour" },
      { from: "1997-10-17", side: "other", party: "Christian Democrats" },
      { from: "2000-03-17", side: "labour", party: "Labour" },
      { from: "2001-10-19", side: "other", party: "Christian Democrats" },
      { from: "2005-10-17", side: "labour", party: "Labour" },
      { from: "2013-10-16", side: "other", party: "Conservatives" },
      { from: "2021-10-14", side: "labour", party: "Labour" },
    ],
    source: { name: "Norwegian government, previous governments", url: "https://www.regjeringen.no/en/the-government/previous-governments/" },
    note: "The party of the prime minister.",
  },
  JPN: {
    label: "Led by",
    sides: [
      { key: "ldp", label: "Liberal Democratic Party", ...BLUE },
      { key: "dpj", label: "Democratic Party of Japan", ...RED },
    ],
    governments: [
      { from: "1996-01-11", side: "ldp", party: "Liberal Democratic Party" },
      { from: "2009-09-16", side: "dpj", party: "Democratic Party of Japan" },
      { from: "2012-12-26", side: "ldp", party: "Liberal Democratic Party" },
    ],
    source: { name: "Prime Minister's Office of Japan, past cabinets", url: "https://www.kantei.go.jp/jp/rekidainaikaku/index.html" },
    note: "The party of the prime minister.",
  },
};

const day = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", timeZone: "UTC" });

/** Who governed during a calendar year: "Coalition, then Labor from 23 May". */
export function inOffice({ governments }: Office, year: number) {
  const start = governments.findLast((g) => g.from <= `${year}-01-01`);
  const during = governments.filter((g) => g.from > `${year}-01-01` && g.from <= `${year}-12-31`);
  return [start?.party, ...during.map((g) => `${start ? "then " : ""}${g.party} from ${day.format(new Date(g.from))}`)].filter(Boolean).join(", ");
}

/** Bands need one column per year, in order. */
export const hasTimeline = (years: number[]) => years.length > 1 && years.every((y, i) => i === 0 || y === years[i - 1] + 1);

/** Spells in office, in columns from the left edge. A column is the calendar year it is labelled with. */
export function officeBands({ governments, sides }: Office, years: number[]) {
  const at = (date: string) => {
    const y = Number(date.slice(0, 4));
    const start = Date.UTC(y, 0, 1);
    return y - years[0] + (Date.parse(date) - start) / (Date.UTC(y + 1, 0, 1) - start);
  };
  const bands: { side: Side; from: number; to: number }[] = [];
  governments.forEach((g, i) => {
    const next = governments[i + 1];
    const from = Math.max(0, at(g.from));
    const to = Math.min(years.length, next ? at(next.from) : Infinity);
    if (to <= from) return;
    const last = bands.at(-1);
    if (last?.side.key === g.side) last.to = to;
    else bands.push({ side: sides.find((s) => s.key === g.side)!, from, to });
  });
  return bands;
}

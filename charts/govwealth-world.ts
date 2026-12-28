import type { HistoryData, HistoryPlace, HistorySeries, HistoryUnit, HistoryViewSpec } from "@/lib/history";
import { formatPercent, formatPercentTick } from "@/lib/format";
import { OFFICES } from "@/lib/office";
import raw from "@/data/govwealth-world.json";

const data = raw as unknown as HistoryData;

const minus = (f: (v: number) => string) => (v: number) => f(v).replace("-", "−");
const gdp: HistoryUnit = { key: "gdp", label: "% of GDP", format: minus(formatPercent), tick: minus(formatPercentTick) };

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const tenths = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function moneyIn(sign: string, letter: "b" | "tn", name: string): HistoryUnit {
  const text = (v: number, f: Intl.NumberFormat) => `${v < 0 ? "−" : ""}${sign}${f.format(Math.abs(v))}${letter}`;
  const shown = { format: (v: number) => text(v, Math.abs(v) < 100 ? tenths : whole), tick: (v: number) => text(v, whole) };
  return {
    key: "money",
    label: name,
    ...shown,
    real: {
      key: "moneyReal",
      label: `${name} in 2024 prices`,
      ...shown,
      note: "Each year's figures are converted to 2024 prices with the average consumer price index for that year.",
    },
  };
}

const PARTS: HistorySeries[] = [
  { key: "natural", group: "Owns", label: "Minerals and other natural resources", detail: "in the ground, not land", color: "#8a8a8a" },
  { key: "investments", group: "Owns", label: "Cash and bonds", color: "#257de0" },
  { key: "loans", group: "Owns", label: "Loans and money owed to it", detail: "student loans, unpaid tax", color: "#00b894" },
  { key: "equity", group: "Owns", label: "Businesses and shares", detail: "public companies, investment funds", color: "#f2a600" },
  { key: "land", group: "Owns", label: "Land", color: "#ee7fac" },
  { key: "built", group: "Owns", label: "Buildings, roads and equipment", color: "#008a17" },
  { key: "borrowing", group: "Owes", label: "Borrowing", detail: "bonds, loans, deposits", color: "#ec4647" },
  { key: "pensions", group: "Owes", label: "Staff pensions", detail: "with small amounts of insurance", color: "#6a4ce2" },
  { key: "other", group: "Owes", label: "Everything else owed", detail: "unpaid bills, tax refunds due", color: "#f47230" },
];

interface Entry {
  code: string;
  name: string;
  title: string;
  money: HistoryUnit;
  date: string;
  color: string;
  notes: string[];
}

const MARKET =
  "Bonds are valued at what they would sell for. When interest rates rise, as in 2022, the same debt counts for less, so net worth can improve without anything being repaid.";

const COUNTRIES: Entry[] = [
  {
    code: "AUS",
    name: "Australia",
    title: "What all Australian governments own and owe",
    money: moneyIn("$", "b", "$ billion"),
    date: "30 June",
    color: "#257de0",
    notes: [
      "Federal, State and local government together. Coal, iron ore, gas and other minerals in the ground belong to governments. They more than account for the rise since 2005. New Zealand, the UK, the US, Norway and Japan don't report theirs.",
      "Without minerals, these figures are within 4% of Treasury's own total since 2018, but up to 17% below it between 2009 and 2017.",
    ],
  },
  {
    code: "NZL",
    name: "New Zealand",
    title: "What New Zealand's governments own and owe",
    money: moneyIn("NZ$", "b", "NZ$ billion"),
    date: "30 June",
    color: "#191919",
    notes: [
      "Central and local government together. State-owned companies count only as the value of the government's stake.",
      "Accident compensation claims are left out: NZ$69 billion in 2025. Minerals are not reported.",
    ],
  },
  {
    code: "GBR",
    name: "United Kingdom",
    title: "What UK governments own and owe",
    money: moneyIn("£", "b", "£ billion"),
    date: "31 December",
    color: "#ec4647",
    notes: [
      "Central and local government together. Most public service pensions have no fund behind them and are left out. Counting them would take 2024 net worth from about −£580 billion to about −£1,800 billion, by the Office for National Statistics' own measure.",
      "The 2008–2010 jump in borrowing includes two failed banks taken over by the government. Minerals are not reported.",
    ],
  },
  {
    code: "USA",
    name: "United States",
    title: "What US governments own and owe",
    money: moneyIn("US$", "b", "US$ billion"),
    date: "31 December",
    color: "#6a4ce2",
    notes: [
      "Federal, state and local government together. Land and minerals are not reported, so the total is less than the governments own.",
      "Staff pensions count only the shortfall in the pension funds. A change of source added about US$740 billion of state and local debt in 2004.",
      "There is no official average price index for 2025, so 2025 can't be adjusted for inflation.",
    ],
  },
  {
    code: "CAN",
    name: "Canada",
    title: "What Canadian governments own and owe",
    money: moneyIn("C$", "b", "C$ billion"),
    date: "31 December",
    color: "#f2a600",
    notes: [
      "Federal, provincial and local government together. The Canada and Quebec Pension Plan funds are included, but not the pensions they will pay. Without those funds, 2025 net worth would be C$397 billion instead of C$1,335 billion.",
      "Several lines jump in 2004 and 2008, which looks like a change of source. This isn't confirmed.",
    ],
  },
  {
    code: "NOR",
    name: "Norway",
    title: "What Norway's governments own and owe",
    money: moneyIn("kr ", "b", "kr billion"),
    date: "31 December",
    color: "#00b894",
    notes: [
      "Central and local government together, including the oil fund (Government Pension Fund Global), which is most of the shares and bonds.",
      "Land, and oil and gas still in the ground, are not reported. Selling oil and saving the money shows up here as new wealth, though it partly swaps one asset for another.",
      "Staff pensions are not counted as a debt.",
    ],
  },
  {
    code: "JPN",
    name: "Japan",
    title: "What Japan's governments own and owe",
    money: moneyIn("¥", "tn", "¥ trillion"),
    date: "31 December",
    color: "#f47230",
    notes: [
      "Central and local government and the public pension funds. The funds' investments are counted, but not the pensions they will pay. Staff pensions are not counted as a debt.",
      "The central bank is not included, though it owns close to half of the government's bonds. Minerals are not reported.",
    ],
  },
];

const balance = (c: Entry): HistoryViewSpec => {
  const table = data[c.code].values.gdp;
  const partial = c.code === "USA" || c.code === "NOR";
  return {
    id: "world",
    label: c.code === "AUS" ? `Compare: all levels, ${data[c.code].years[0]}–${data[c.code].years.at(-1)}` : `Owns and owes, ${data[c.code].years[0]}–${data[c.code].years.at(-1)}`,
    title: c.title,
    subtitle: partial
      ? "Assets above zero, liabilities below. The black line is what it reports owning minus what it owes. Land is missing."
      : "Assets above zero, liabilities below. The black line is net worth: one minus the other.",
    form: "stack",
    // A part no year reports is left out, not shown as zero.
    series: PARTS.filter((s) => table[s.key].some((v) => v !== null)),
    total: { key: "netWorth", label: partial ? "Net worth, without land" : "Net worth", color: "#191919" },
    units: [gdp, c.money],
    yearLabel: (y) => `${c.date} ${y}`,
    notes: [...c.notes, MARKET],
    data: data[c.code],
  };
};

const REPORT = { label: "Research report on the seven countries", url: "https://github.com/bohemian-miser/econ_charts/blob/main/reports/Government%20wealth%20in%20seven%20countries.md" };

const lines = (codes: string[]): HistorySeries[] => COUNTRIES.filter((c) => codes.includes(c.code)).map((c) => ({ key: c.code, label: c.name, color: c.color }));

export const australiaCompared = balance(COUNTRIES[0]);

export const otherCountries: HistoryPlace[] = COUNTRIES.slice(1).map((c) => ({ id: c.code, name: c.name, office: OFFICES[c.code], report: REPORT, views: [balance(c)] }));

export const together: HistoryPlace = {
  id: "all",
  name: "All seven together",
  report: REPORT,
  views: [
    {
      id: "alike",
      label: "Like for like, 1990–2025",
      title: "Government wealth in seven countries, like for like",
      subtitle: "Buildings, roads, equipment and financial assets, minus debts. Leaves out what some countries don't report.",
      form: "lines",
      choose: true,
      series: lines(COUNTRIES.map((c) => c.code)),
      units: [gdp],
      yearLabel: String,
      notes: [
        "Every country is measured on the same parts. Land, minerals and staff pension debts are left out for all of them, because some don't report them.",
        "Still uneven: Canada and Japan count their public pension funds but not the pensions they will pay. Norway counts its oil fund.",
        "All levels of government in each country. Australia and New Zealand are at 30 June, the others at 31 December. Untick a country to see the rest more closely.",
        MARKET,
      ],
      data: data.alike,
    },
    {
      id: "published",
      label: "Full net worth, 1990–2025",
      title: "Net worth of governments in five countries",
      subtitle: "Everything each country reports, with land. The US and Norway are left out because they don't report land.",
      form: "lines",
      choose: true,
      series: lines(["AUS", "NZL", "GBR", "CAN", "JPN"]),
      units: [gdp],
      yearLabel: String,
      notes: [
        "Not a fair race. Only Australia and Canada count minerals, and the UK and Japan leave out most or all staff pensions. The like-for-like view removes those differences.",
        "All levels of government in each country. Australia and New Zealand are at 30 June, the others at 31 December.",
        MARKET,
      ],
      data: data.published,
    },
  ],
};

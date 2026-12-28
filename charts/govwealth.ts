import type { HistoryData, HistoryPlace, HistorySpec, HistoryUnit } from "@/lib/history";
import { formatPercent, formatPercentTick } from "@/lib/format";
import { OFFICES } from "@/lib/office";
import { australiaCompared, otherCountries, together } from "./govwealth-world";
import raw from "@/data/govwealth.json";

const data = raw as unknown as HistoryData;

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const tenths = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const money = (sign: string, unit: string) => (v: number) => {
  const size = Math.abs(v);
  return `${v < 0 ? "−" : ""}${sign}${(size < 100 ? tenths : whole).format(size)}${unit}`;
};
const minus = (f: (v: number) => string) => (v: number) => f(v).replace("-", "−");

const gdp: HistoryUnit = { key: "gdp", label: "% of GDP", format: minus(formatPercent), tick: minus(formatPercentTick) };
const billions = { format: money("$", "b"), tick: (v: number) => `${v < 0 ? "−" : ""}$${whole.format(Math.abs(v))}b` };
const in2026 = (key: string): HistoryUnit => ({
  key,
  label: "$ billion in June 2026 prices",
  ...billions,
  note: "Each year's figures are converted to June 2026 dollars with the consumer price index for that June quarter.",
});
const dollars: HistoryUnit = { key: "dollars", label: "$ billion", ...billions, real: in2026("dollarsReal") };
const pounds: HistoryUnit = { key: "pounds", label: "£ million", format: money("£", "m"), tick: (v) => `£${whole.format(v)}m` };

const june = (y: number) => `30 June ${y}`;
const REPORT = "https://github.com/bohemian-miser/econ_charts/blob/main/reports/Australian%20government%20wealth%20since%201901.md";

const australia: HistoryPlace = {
  id: "AUS",
  name: "Australia",
  office: OFFICES.AUS,
  report: { label: "Full research report", url: REPORT },
  views: [
    {
      id: "balance",
      label: "Owns and owes, 2001–2026",
      title: "What the Commonwealth owns and owes",
      subtitle: "Assets above zero, liabilities below. The black line is net worth: one minus the other.",
      form: "stack",
      series: [
        { key: "investments", group: "Owns", label: "Cash and investments", detail: "deposits, bonds and funds, including Future Fund holdings", color: "#257de0" },
        { key: "loans", group: "Owns", label: "Loans and money owed to it", detail: "student loans, unpaid tax", color: "#00b894" },
        { key: "equity", group: "Owns", label: "Businesses and shares", detail: "Telstra until 2006, NBN Co, Reserve Bank, Future Fund shares", color: "#f2a600" },
        { key: "property", group: "Owns", label: "Land and buildings", color: "#ee7fac" },
        { key: "equipment", group: "Owns", label: "Equipment and other", detail: "defence equipment, infrastructure, stores, software, collections", color: "#008a17" },
        { key: "borrowing", group: "Owes", label: "Borrowing", detail: "government bonds, loans, leases", color: "#ec4647" },
        { key: "super", group: "Owes", label: "Staff pensions", detail: "public service and military superannuation", color: "#6a4ce2" },
        { key: "other", group: "Owes", label: "Everything else owed", detail: "military compensation, leave, unpaid bills, provisions", color: "#f47230" },
      ],
      total: { key: "netWorth", label: "Net worth", color: "#191919" },
      units: [gdp, dollars],
      breaks: [
        { year: 2008, label: "Rules change" },
        { year: 2020, label: "Leases added" },
      ],
      yearLabel: june,
      notes: [
        "General government sector: departments and agencies. Businesses it owns, such as Australia Post and NBN Co, appear only as the value of its stake.",
        "Each year is shown as first published. Of the $77 billion rise in 2008, $53 billion came from new accounting rules, including about $32 billion of defence weapons counted for the first time. The government's own revised series applies newer rules throughout, which puts 2005 at +$11 billion instead of −$32 billion.",
        "Staff pensions are valued with the bond rate on the day. Low rates make the same promises look larger, as in 2012 and 2020.",
        "The table leaves out the power to tax and future age pensions.",
      ],
      data: data.balance,
    },
    {
      id: "levels",
      label: "All governments, 2000–2024",
      title: "Net worth of all Australian governments",
      subtitle: "The States own more than they owe. The Commonwealth has owed more than it owns since 2010.",
      form: "lines",
      series: [
        { key: "statesCouncils", label: "States and councils", detail: "to 2011", color: "#f47230" },
        { key: "states", label: "States", detail: "from 2012, without councils", color: "#f47230" },
        { key: "all", label: "All governments", detail: "with councils and universities", color: "#257de0" },
        { key: "commonwealth", label: "Commonwealth", color: "#00b894" },
      ],
      units: [gdp, dollars],
      breaks: [{ year: 2012, label: "States without councils" }],
      yearLabel: june,
      notes: [
        "The lines don't add up to the total: councils, universities and the removal of double counting make up the rest.",
        "The Commonwealth line here is Treasury's revised series, which applies newer accounting rules to earlier years. It differs from the first-published figures in the other view.",
        "Outcomes only. Treasury has also published estimates for later years.",
      ],
      data: data.levels,
    },
    {
      id: "debt",
      label: "Debt, 1950–2026",
      title: "Government securities on issue",
      subtitle: "Money borrowed by the Commonwealth, for itself and on behalf of the States, at face value.",
      form: "stack",
      series: [
        { key: "states", label: "For the States", color: "#f47230" },
        { key: "commonwealth", label: "Commonwealth", color: "#257de0" },
      ],
      units: [gdp, dollars],
      breaks: [{ year: 1996, label: "New source, one total" }],
      yearLabel: june,
      notes: [
        "From 1996 the source gives one total. It includes the small remaining amount borrowed for the States ($8 billion in 1995).",
        "Gross debt: it doesn't subtract what the government owns. No GDP figure from the same sources was found for years before 1950.",
      ],
      data: data.debt,
    },
    {
      id: "purpose",
      label: "War and works debt, 1912–1961",
      title: "What the Commonwealth borrowed for",
      subtitle: "From 1916 to 1961, most of its debt came from two world wars.",
      form: "stack",
      series: [
        { key: "works", label: "Works and other purposes", color: "#257de0" },
        { key: "war", label: "War", color: "#ec4647" },
      ],
      units: [{ ...pounds, real: in2026("poundsReal") }],
      breaks: [{ year: 1932, label: "Debt to Britain left out" }],
      yearLabel: june,
      notes: [
        "Pounds of the day, unless adjusted for inflation. One pound became two dollars in 1966. The price index used starts in 1922.",
        "The fall in 1932 is not a repayment. About £80 million owed to Britain for the First World War stopped being counted.",
        "The Treasury statements for 1910 and 1911 list no public debt. The States' own debts are not included.",
      ],
      data: data.purpose,
    },
    {
      id: "works",
      label: "What it built, 1901–1962",
      title: "Commonwealth capital spending since Federation",
      subtitle: "Everything spent on works and equipment from 1901 up to each date, by purpose.",
      form: "stack",
      series: [
        { key: "post", label: "Post Office", detail: "post, telegraph and telephone", color: "#257de0" },
        { key: "defence", label: "Defence", detail: "bases, ships, munitions, stores", color: "#f47230" },
        { key: "homes", label: "War Service Homes", detail: "loans to veterans", color: "#00b894" },
        { key: "snowy", label: "Snowy Mountains scheme", color: "#f2a600" },
        { key: "railways", label: "Railways", detail: "with some other works in 1914 and 1921", color: "#ee7fac" },
        { key: "territories", label: "Territories and Canberra", color: "#008a17" },
        { key: "aviation", label: "Civil aviation", detail: "airports, Qantas, TAA", color: "#6a4ce2" },
        { key: "rest", label: "Everything else", detail: "merchant ships, public buildings and more", color: "#8a8a8a" },
      ],
      units: [{ key: "share", label: "Share", format: formatPercent, tick: formatPercentTick }, pounds],
      yearLabel: (y) => `Spent from 1901 to June ${y}`,
      notes: [
        "This is money spent, not what the assets were worth. It includes used-up munitions and loans since repaid, with nothing taken off for wear. It can't be adjusted for inflation, because each total mixes spending from many different years.",
        "No full Commonwealth balance sheet from before 1970 was found, so this is the closest record of what the early Commonwealth owned.",
        "Property taken over from the States at Federation, about £11 million, is not included.",
      ],
      data: data.works,
    },
    australiaCompared,
  ],
};

export const govWealth: HistorySpec = {
  id: "gov-wealth",
  tab: "Government wealth",
  places: [australia, ...otherCountries, together],
};

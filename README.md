# econ_charts

Bar chart races, and one long history, built with Next.js and TypeScript, published at
<https://bohemian-miser.github.io/econ_charts/>.

| Chart | Source | Years |
| --- | --- | --- |
| Unemployment + inflation | IMF DataMapper `LUR`, `PCPIPCH` (default) | 2000–2026, 2026 is a projection |
| | World Bank `SL.UEM.TOTL.ZS`, `FP.CPI.TOTL.ZG` | 2000–2025 |
| Median wealth per adult | UBS / Credit Suisse Global Wealth Databook 2023, Table 2-2 | 2000–2022 |
| Government wealth | Australia: Final Budget Outcomes and budget papers since 1901, RBA. Seven countries: OECD, Stats NZ, Statistics Norway | Australia 1901–2026, others from 1970 at the earliest |

The population and GDP filters use IMF `LP` and `NGDPD` for 2025, whatever year is on screen, so that countries don't
come and go during playback. The two compared countries are never filtered out.

```sh
npm install
npm run dev      # http://localhost:3000
npm test         # data, ranking and parser tests
npm run build && CHROMIUM=/usr/bin/chromium npm run e2e   # drives the built page
```

Pushing to `main` deploys to GitHub Pages.

## Data

`npm run ingest` refetches the IMF and World Bank series and rewrites `data/*.json`. The files follow
`data/schema/dataset.schema.json`; missing figures are `null` and show as N/A.

- A country is ranked in a year only if the source has every component for it.
- Between years, only bar lengths and positions are animated. The printed year and values switch from one published
  figure to the next.
- The wealth figures come from `data/sources/ubs-databook-2023.csv`, extracted from the PDF with
  `npx tsx scripts/extract-databook.ts <databook.pdf>` (needs `pdftotext`).
- Later UBS reports list medians for only about 30 countries, and their figures may not be comparable with the 2023
  databook's. Add those years with the upload box on the page. It accepts either layout:

```csv
Country,Year,Median wealth per adult (USD)
```

```csv
Country,2023,2024,2025
```

An upload lasts until the page is reloaded.

### Australian government wealth

The research report is [here](<reports/Australian government wealth since 1901.md>), with notes behind it in
`research_notes/`. `scripts/ingest-govwealth.ts` builds `data/govwealth.json` from five tables in `data/sources/`; each row
has the address of the PDF it came from.

- `fbo-balance-sheets.csv` is every printed line of the federal balance sheet, 2000–2026. For a new year, add its PDF to
  `scripts/extract-balance-sheets.ts` and run it. It stops if the lines don't add up to the printed totals.
- `net-worth-by-level.csv`, `debt-by-purpose.csv`, `capital-works.csv` and `securities-share-of-gdp.csv` were read from
  budget papers and an RBA workbook, some of them scans.
- The views use different measures, so they are not joined into one line. A dashed line marks each change of method.
- Party in office comes from the dates in `lib/office.ts`. Add a line there after a change of government.

### Government wealth in other countries

`scripts/ingest-govwealth-world.ts` builds `data/govwealth-world.json`. The [report](<reports/Government wealth in seven countries.md>)
explains the comparison. Before changing the script, know that:

- The OECD labels years differently from table to table. The comment at the top says how each country is lined up on one date, and
  a test compares the result with each country's own statistics.
- The country has to be in the OECD address itself. Its cache ignores the filters after the `?`.
- `CACHE_DIR=some/folder` keeps downloads, so a run cut short can carry on.

## Adding a chart

For a race between countries:

1. Write a script in `scripts/` that saves a `Dataset` (`lib/schema.ts`) with `saveDataset`. Country keys are ISO3 codes;
   `findCountry` in `lib/countries.ts` turns names into codes.
2. Describe the chart in `charts/<name>.ts` as a `ChartSpec` (`lib/chart-spec.ts`): title, datasets, one or two stacked
   series, number formats, and the two countries highlighted at first.
3. Add it to the list in `charts/index.ts`.

It gets a tab with playback, country switches, comparison pickers, tooltips, the table, sources and the GIF button.

`lib/race/` holds the drawing code and doesn't use React: `frame.ts` ranks and tweens, `paint.ts` draws a frame to a
canvas, `player.ts` runs it live and `gif.ts` exports it. Colours are in `theme.ts`.

For countries one at a time, write a `HistorySpec` (`lib/history.ts`) and add it to `histories` in `charts/index.ts`.

# econ_charts

Bar chart races built with Next.js and TypeScript, published at
<https://bohemian-miser.github.io/econ_charts/>.

| Chart | Source | Years |
| --- | --- | --- |
| Unemployment + inflation | IMF DataMapper `LUR`, `PCPIPCH` (default) | 2000–2026, 2026 is a projection |
| | World Bank `SL.UEM.TOTL.ZS`, `FP.CPI.TOTL.ZG` | 2000–2025 |
| Median wealth per adult | UBS / Credit Suisse Global Wealth Databook 2023, Table 2-2 | 2000–2022 |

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

## Adding a chart

1. Write a script in `scripts/` that saves a `Dataset` (`lib/schema.ts`) with `saveDataset`. Country keys are ISO3 codes;
   `findCountry` in `lib/countries.ts` turns names into codes.
2. Describe the chart in `charts/<name>.ts` as a `ChartSpec` (`lib/chart-spec.ts`): title, datasets, one or two stacked
   series, number formats, and the two countries highlighted at first.
3. Add it to the list in `charts/index.ts`.

It gets a tab with playback, country switches, comparison pickers, tooltips, the table, sources and the GIF button.

`lib/race/` holds the drawing code and doesn't use React: `frame.ts` ranks and tweens, `paint.ts` draws a frame to a
canvas, `player.ts` runs it live and `gif.ts` exports it. Colours are in `theme.ts`.

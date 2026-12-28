# New Zealand: government balance sheet

NZ$, balances at 30 June. **[R]** = I read the source. **[X]** = extract only (seen in a search extract).

## Access
www.treasury.govt.nz returned 403 to every page request, so I stopped there. figure.nz, sec.gov, parliament.nz and datainfoplus.stats.govt.nz were blocked by our network. **Every Crown figure and government date is therefore [X].** Stats NZ files are [R].

## Main finding: the 2015-2025 gap can be filled
Stats NZ publishes the full general government balance sheet for 2009-2026, including non-financial assets. It is in `nzl-general-government-balance-sheet.csv` [R] ([release](https://www.stats.govt.nz/information-releases/government-finance-statistics-general-government-year-ended-june-2026/)). I recommend it for the main chart.

## Cross-check with the OECD
$ billion. OECD net worth = financial + non-financial assets - liabilities.

| | OECD assets | Stats NZ assets | OECD liabilities | Stats NZ liabilities | OECD net worth | Stats NZ net worth |
|---|---|---|---|---|---|---|
| 2010 | 298.5 | 303.3 | 80.4 | 80.4 | 218.1 | 222.9 |
| 2012 | 318.3 | 323.9 | 124.4 | 124.4 | 193.9 | 199.4 |
| 2014 | 337.7 | 342.1 | 120.3 | 120.3 | 217.4 | 221.8 |

All gaps are under 3%, and all sit in non-financial assets. The OECD matches Stats NZ's November 2025 edition; the 2026 edition raised 2025 liabilities from 288.7 to 290.6.

## Crown versus general government
`nzl-crown-balance-sheet.csv` covers June 1993-2026.

| | Crown (Treasury accounts) | General government (OECD, Stats NZ) |
|---|---|---|
| Councils | Excluded | Included |
| State enterprises, Crown entities | Assets and debts added line by line (since 2002/03) | Enterprises outside; held as an equity asset |
| Universities | Net equity only | Not established |
| Accident compensation (ACC) claims | Liability | Memo item, **not** in liabilities |

At June 2025 net worth was 189.1 (Crown) [X] and 469.3 (general government) [R]. Councils (200.3) and ACC claims (68.8) [R] account for 269.1 of the 280.2 difference (my arithmetic). Never splice the two series.

Sources: [Treasury accounting policies 2024](https://www.treasury.govt.nz/sites/default/files/2024-10/accpol-fsgnz24.pdf) [X]; [Stats NZ balance sheet notes](https://datainfoplus.stats.govt.nz/item/nz.govt.stats/53f2e711-6c63-4453-af63-6db5ff5432cf/16/pdf/en-NZ) [X].

## What makes comparison hard
- **ACC is left out.** The published liability lines add to the total without it [R]. ACC claims were 26.4 in 2009 and 73.1 in 2026. Stats NZ classes ACC as a [social security fund](https://www.stats.govt.nz/assets/Uploads/Retirement-of-archive-website-project-files/Methods/Annual-national-accounts-sources-and-methods/Annual-national-accounts-sources-and-methods.pdf) (p. 29) [R].
- **Staff pensions are counted.** Retirement liabilities were 7.1 in 2025 [R]. OECD "F6" is these plus other insurance: in 2011, 11.1 + 10.6 = 21.7 [R].
- **Land is counted:** 98.6 in 2025 [R].
- **Minerals are not visible.** Non-produced assets are only land and intangibles [R], and Stats NZ's definition of land excludes subsoil assets (same PDF, p. 31) [R].
- **Public companies** appear as equity: 86.9 of "equity accounted investments" in 2025 [R].
- **NZ Super Fund:** the Crown accounts show its controlled investments at fair value [X]. I did not confirm its line in the general government figures.
- **OECD file trap:** `t710r.csv` holds both US$ and NZ$ rows. Filter `UNIT_MEASURE = XDC`.

### Breaks in the Crown series
- **2002/03:** line-by-line consolidation began. 2002 liabilities go from 53.9 to 69.6 ([Dec 2002 statements](https://www.treasury.govt.nz/sites/default/files/2011-04/fsgnz-6mths-dec02.pdf)) [X].
- **2005-2007, IFRS:** 2006 net worth goes from 71.4 to 84.0 on restatement [X]. The CSV keeps both 2006 rows.
- **2014:** move to public-sector (PBE) standards [X].
- **Before 2003:** assets include enterprises at net value only. A backdated [net worth series](https://figure.nz/chart/HBlyelVir8P8SBFy) from 1997 is about 4 to 5 higher than the figures published then [X].

## What moved the numbers
1. **1998/99, Crown net worth 9.9 to 6.0:** existing ACC claims were recognised (6.1), partly offset by a 1.8 surplus ([filing](https://www.sec.gov/Archives/edgar/data/216105/000104746903010222/a2105180zex-99_3.htm)) [X].
2. **2010-2012, general government net worth 222.9 to 199.4:** liabilities rose 44.0. Debt securities rose 25.4, and insurance liabilities went from 0.1 to 10.6 in 2011 [R]. The Canterbury earthquakes cost the Crown a net 15.1 ([2022 Investment Statement](https://www.treasury.govt.nz/publications/investment-statement/he-puna-hao-patiki-2022-investment-statement)) [X]. The link to the insurance jump is my inference.
3. **2017/18, general government net worth up 27.6:** Stats NZ cites state highway [revaluations](https://www.stats.govt.nz/information-releases/government-finance-statistics-general-government-year-ended-june-2018/) [R].
4. **2019/20, COVID-19:** general government liabilities up 48.1 and net worth down 9.2 [R]. Stats NZ first reported a 17.4 fall, so recent years revise heavily. Crown net worth fell 27.4 [X].
5. **2020/21-2021/22, general government net worth 337.3 to 422.7:** 62.1 came from non-financial "other economic flows" (mainly price and revaluation changes), not saving [R].

## Governments
See `nzl-governments.csv` [X], from Parliament's [list](https://www3.parliament.nz/en/visit-and-learn/mps-and-parliaments-1854-onwards/prime-ministers-of-new-zealand-since-1856/). Row one is the Liberal government already in office in 1900. NZHistory dates Clark from 5 December 1999, Parliament from 10 December. The United/Reform coalition of 1931 is a change of governing parties under the same leader. After the November 2026 election no new government had formed by [24 December](https://www.france24.com/en/live-news/20261224-new-zealand-prime-minister-says-no-deal-reached-on-new-government) [X].

## Gaps
- 1994, 1995: net worth only. 1997: no total liabilities.
- 1998-2000: no borrowings or pensions. 2022-2023: no property or financial assets.
- Pension liability missing for 1993-2000, 2005-2007 (IFRS basis), 2011-2012, 2015, 2025-2026.
- Total insurance liability found only for 2013, 2014, 2016 and 2023-2026; ACC alone is available from 2009.
- No page numbers for Crown rows; the CSV names the table. Check against Treasury's own files before publishing.

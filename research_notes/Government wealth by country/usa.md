# United States (usa)

Read directly unless marked "extract only". Sources: [FY2025 Financial Report](https://fiscal.treasury.gov/system/files/2026-03/FY-2025-Financial-Report-3-19-2025(Final).pdf). [Z.1 data](https://www.federalreserve.gov/releases/z1/current/z1_csv_files.zip), [sector descriptions](https://www.federalreserve.gov/releases/z1/20260611/html/table_desc_sectors.htm). USD, end of calendar year unless stated. "Z.1" is the Federal Reserve's Financial Accounts, release of 10 December 2026. Since June 2026, table S.7.a is S1311.i.a (federal) and S.8.a is S13M.i.a (state and local).

## Federal versus state and local
Net worth, $bn. All years 1945-2025 are in `usa-levels.csv`.

| Year | Federal | State and local | Sum | OECD general government |
|---|---|---|---|---|
| 1970 | -169 | 283 | 114 | 58 |
| 1990 | -1,865 | 1,825 | -40 | -363 |
| 2012 | -10,178 | 5,380 | -4,798 | -5,873 |
| 2020 | -17,789 | 8,084 | -9,705 | -11,120 |
| 2025 | -25,454 | 15,321 | -10,133 | -12,136 |

The negative is entirely federal. State and local governments own 78% of the fixed assets (17,548 of 22,485 in 2025), with positive net worth every year.

## Cross-check with OECD
- **Financial side agrees.** Consolidated liabilities, Z.1 table S13.s against OECD: 21,458 / 21,560 (2012), 33,872 / 33,977 (2020), 41,895 / 42,082 (2025). All within 0.5%. Net financial worth is within 0.6% in the same years.
- **Fixed assets do not.** OECD is about 8% lower: 11,538 against 12,516 (2012), 14,951 against 16,255 (2020), 20,644 against 22,485 (2025). In 2025, 1,798 of the 1,841 gap is structures. This makes OECD net worth about $2.0tn worse in 2025.
- **Likely cause, not confirmed:** the Fed's state and local sector explicitly includes government enterprises (Z.1 sector descriptions). OECD general government probably leaves them out.
- Do not add the CSV's federal and state gross assets or liabilities: they hold claims on each other (state holdings of Treasuries were 1,633 in 2025). Net worth can be added.

## Financial Report of the US Government
Federal only, 30 September. $bn, from the [Fiscal Data API](https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/balance_sheets) (first published):

| FY | Assets | Liabilities | Net position | Z.1 federal net worth, December |
|---|---|---|---|---|
| 2012 | 2,748 | 18,849 | -16,101 | -10,178 |
| 2020 | 5,951 | 32,744 | -26,796 | -17,789 |
| 2025 | 6,055 | 47,779 | -41,723 | -25,454 |

Main differences in 2025:
- **Employee and veteran benefits: 15,472** (Note 13), including veterans' compensation 7,303, pensions 5,842 and retiree health 1,890. Z.1 has no line for veterans' compensation. Its federal retirement-related amounts total about 4,360: 663 unfunded pensions, 3,222 Treasury securities held by the pension funds (inside "loans"), and 474 retiree health funds.
- **Environmental clean-up: 667.** Z.1 shows no such line.
- **Fixed assets: 1,400** net property, plant and equipment, against 4,937 in Z.1, which uses current cost and counts 1,556 of intellectual property, mostly research.
- Neither counts future Social Security and Medicare benefits as a liability. The Report shows them in separate statements.

## What makes comparison hard
- **Land: not counted.** Z.1 labels nonfinancial assets "does not include land", and the OECD file has no US land. The Report carries only 23.2 of land (Note 6). It lists 665 million acres in unaudited information, without a value. From FY2026 even the 23.2 comes off (SFFAS 59, Note 1).
- **Minerals: not counted.** The Report's unaudited section values future federal royalties on proved oil and gas at 75.3 and coal at 7.3.
- **Staff pensions: counted, as the shortfall.** The sponsor's unfunded obligation is a government liability (OECD F64: 3,226 in 2025). Pension funds are a separate financial sector, so their assets are outside government. State and local entitlements were 9,466 in 2025, of which 2,494 unfunded.
- **Pension discount rates differ.** State and local obligations cover benefits accrued at current salaries, at a rate based on AAA corporate bonds. Federal ones include projected salary growth and use the plans' own actuarial rates ([FEDS Notes, 2014](https://www.federalreserve.gov/econresdata/notes/feds-notes/2014/introducing-actuarial-liabilities-funding-status-defined-benefit-pensions-us-financial-accounts-20141031.html)).
- **State retiree health:** no line in the table, so apparently omitted.
- **Gold: market value** (Z.1 F1.s note 2), 1,142 in 2025. The Federal Reserve, Fannie Mae and Freddie Mac are outside government, though the federal stake in the last two is an asset.

### Breaks
- **2004:** municipal debt changed source, adding $740bn in 2004:Q1 when introduced ([Z.1, December 2011](https://www.federalreserve.gov/releases/z1/20111208/z1.pdf)). Current data show it rising from 1,559 to 2,383.
- **Pension discount rate** (extract only, BEA [July 2020](https://apps.bea.gov/scb/issues/2020/07-july/0720-state-pension-estimates.htm) and [2023](https://apps.bea.gov/scb/issues/2023/08-august/0823-rea-preview.htm)): 6% 2000-03, 5.5% 2004-09, 5% 2010-12, 4% from 2013, 5% from 2022. State entitlements jumped 15% in 2013 and fell 9% in 2022.

## What moved the numbers (Z.1, both levels)
1. **2008: -1,367.** State pension shortfall rose from 1,630 to 2,695 as fund assets fell; federal net worth fell 548.
2. **2009-2012: -4,329.** Mostly federal, down 5,070, as debt securities rose with deficits.
3. **2020: -2,098.** Federal net worth fell 2,988 in the pandemic. Paycheck Protection Program payables alone were 433.
4. **2021-22: +1,742,** despite federal deficits. Fixed assets were revalued up 3,787 on construction prices. The 2022 rate change also helped.
5. **2025: +256.** Gold gained about 460, structures were revalued, and strong markets cut pension shortfalls.

## Governments
`usa-governments.csv` starts with the party in office in 1900. Successions within a party are omitted. All extract only (sites blocked). Extracts showed the 1933 and 1961-2025 dates. The 1897, 1913, 1921 and 1953 dates are the standard ones but were not seen on the cited pages. Parties match nominee lists at the [American Presidency Project](https://www.presidency.ucsb.edu/presidents).

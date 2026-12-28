# Canada (`can`): government balance sheet

**How this was read.** OECD figures were read directly from the OECD data service (tables T0710 and T2600). Statistics Canada, canada.ca and the Library of Parliament were blocked, so **everything not from the OECD is "extract only"**: seen in search extracts, not on the page. C$ billion, end of year, unless stated. No gaps were filled.

## 1. Cross-check

OECD general government:

| | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Total assets | 4,017 | 4,218 | 4,384 | 4,810 | 5,133 |
| Liabilities | 3,326 | 3,131 | 3,330 | 3,587 | 3,798 |
| **Net worth** | **691** | **1,087** | **1,054** | **1,223** | **1,335** |
| Net worth, % of GDP | 27.2 | 38.0 | 35.6 | 39.3 | 41.1 |

Statistics Canada net worth (the OECD is higher every time):

| Year | Published | OECD | Gap |
|---|---|---|---|
| 2022 | 30.6% of GDP [1] | 38.0% | 7.4 points |
| 2023 | 32.4% of GDP [2] | 35.6% | 3.2 points |
| 2024 | 32.7% of GDP [3]; 1,186 in the national balance sheet [4] | 39.3%; 1,223 | 6.6 points; 3% |
| 2025 | 1,225 [4] | 1,335 | 9% |

- [1]-[3] are government finance statistics; [4] is the national balance sheet, the closer match to the OECD. Quarters for [4] were inferred from column order.
- The 2025 gap may be timing: the balance sheet was revised back to 2020 on 11 December 2026 [5]. The revised end-2025 value was not seen.
- Revisions are large: end-2021 was published as 388 in September 2022 [6]; the OECD now shows 691.
- The gap with [1]-[3] is **not explained**.
- Total assets were not found. The nearest liabilities figure, 2025 gross debt of 3,524 [7], leaves out the pension plans; the OECD's 3,798 includes them.

## 2. What makes the figures hard to compare

**The Canada and Quebec Pension Plans are inside, and they dominate.** Statistics Canada classes them as social security funds within general government [8]. OECD sub-sector data (S1314):

| | 2007 | 2015 | 2019 | 2022 | 2025 |
|---|---|---|---|---|---|
| Plans' net financial assets | 157 | 342 | 505 | 654 | 938 |
| Total net worth | 53 | 23 | 344 | 1,087 | 1,335 |
| Net worth without the plans | -104 | -319 | -160 | 433 | 397 |

- The plans are 70% of 2025 net worth. The OECD pension line (F6) for them is zero or blank, so **promised benefits are not shown as a liability**. The base plan is only partially funded [9].
- Suggestion: show net worth with and without the plans.

**Federal and provincial positions are opposite.** 2024 net worth, % of GDP [3]: federal -30.6, provincial and territorial +14.4, pension plans +27.9, total 32.7. Local is therefore about +21 (our subtraction). OECD net *financial* worth in 2025: federal -965, provincial -358, local -42, plans +938.

**Resources in the ground are counted, but only the government's share.** Statistics Canada gives government the present value of expected royalties and special taxes; companies get the rest, about two-thirds on average [10]. OECD minerals and energy: 38 (2015), 124 (2019), 396 (2021), 368 (2025). That is 28% of 2025 net worth.

**Staff pensions are a liability.** The OECD pension line (F6) is 318 in 2025, about 10% of GDP. Statistics Canada has included unfunded staff pensions since 2002 [11]. Staff pension fund assets sit outside government [11]. Government also shows a pension *asset* (F64) of 267 in 2025, up from 5 in 2008; probably claims on plan surpluses, unconfirmed. Canada's "lowest net debt in the G7" measure removes staff pension liabilities and keeps the pension plans' assets [12]; it is not this series.

**Land is counted, partly.** 353 in 2025, all of it land under buildings and structures. No value for other land, such as parks, was found.

**Breaks.**
- *2007/2008:* several lines jump together (deposits 36 to 80, loans 137 to 185, pension liabilities 232 to 290). It looks like a splice; unconfirmed.
- *2003/2004:* pension liabilities fall from 247 to 213 while other payables rise from 172 to 222. Cause unconfirmed.

## 3. What moved the numbers

1. **1990-98, down.** Net financial worth fell from -447 to -834. Federal deficits were still $37.5 billion in 1994-95 [13].
2. **2020, down.** Net financial worth fell 255. Pandemic support produced a $325.5 billion deficit [14].
3. **2021, up 487.** Minerals added 206 as energy and mineral prices rose [15]. Shares held rose 102.
4. **2022, up 396.** Debt securities owed fell 229 at market value. Bond prices fell sharply as yields rose [16]; linking the two is our inference.
5. **2015-25, pension plans up 596,** 45% of the 1,312 rise in net worth. The 2024 gain was 13.2% [17].

## 4. Governments

See `can-governments.csv`. The first row was in office in 1900.
- 1979 and 1984 rest on the Canadian Encyclopedia, 2006 and 2015 on Wikipedia. Check those four against an official page; the rest are from Parliament.
- Borden's 1917 Unionist coalition has no row: Parliament's Library lists him as Conservative.
- Mark Carney succeeded Justin Trudeau on 14 March 2025, both Liberal, so no row.

## Sources

Base for Statistics Canada: `https://www150.statcan.gc.ca/n1/`

1. daily-quotidien/231122/t002c-eng.htm
2. daily-quotidien/241122/t002c-eng.htm
3. daily-quotidien/251121/t002c-eng.htm
4. daily-quotidien/260612/dq260612a-eng.pdf and 260911/dq260911a-eng.pdf
5. daily-quotidien/261211/dq261211a-eng.htm
6. daily-quotidien/220912/t001a-eng.htm
7. Table 10-10-0147-01: https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1010014701
8. pub/13-606-g/2016001/article/14624-eng.htm
9. https://www.osfi-bsif.gc.ca/en/oca/actuarial-reports/actuarial-report-32nd-canada-pension-plan-revised-version
10. pub/13-605-x/2015003/article/14153-eng.pdf
11. https://www.budget.canada.ca/2015/docs/plan/anx2-eng.html
12. https://www.canada.ca/en/department-finance/services/publications/annual-financial-report/2026.html
13. https://www.canada.ca/content/dam/fin/migration/pub/pdfs/update95-e.pdf
14. daily-quotidien/211122/dq211122a-eng.pdf
15. daily-quotidien/220311/dq220311b-eng.htm
16. daily-quotidien/220613/dq220613a-eng.htm
17. daily-quotidien/251121/dq251121b-eng.htm
- OECD: https://sdmx.oecd.org/public/rest/data/ , dataflows DSD_NASEC20@DF_T710R_A and DSD_NASEC10@DF_TABLE9B, read 28 December 2026

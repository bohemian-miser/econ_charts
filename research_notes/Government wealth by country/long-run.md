# Long view: debt, prices and purchasing power, seven countries

The tables this describes (`debt-long-run.csv`, `prices-long-run.csv`, `ppp.csv`) are not in this repository, because of the licence terms in section 5.

Read 28 December 2026. "Extract only" means seen in a search result, not opened.

**Not done:** the Jordà-Schularick-Taylor (JST) comparison. Its files redirect to a host this session refuses.

## 1. Public debt, % of GDP (`debt-long-run.csv`)

Rows marked `recommended = yes` form one gross-debt series per country, to 2024. IMF sources: Historical Public Debt (HPD), Public Finances in Modern History (FPP), Global Debt Database (GDD).

| Country | Use | Level of government | Break |
|---|---|---|---|
| Australia | RBA 1950-88, GDD 1989-2024 | Commonwealth and State securities, then general | 1989: small (16.8 against 17.0) |
| New Zealand | HPD 1860-1985, GDD 1986-2024 | Central throughout | 1986: HPD 70.7, GDD 68.5; 1985 was 71.8 against 62.4 |
| United Kingdom | FPP 1800-2024 | National debt, general from 1970 | 1970: 73.2 against 73.4 |
| United States | HPD 1800-1928, FPP 1929-2024 | Federal, general from 1960 | **1960: 54.3 federal, 61.7 general** |
| Canada | FPP 1870-2024 | Before 1950 the IMF's label (federal) and description (consolidated) conflict; then general | 1950: 87.6 against 89.4 |
| Norway | FPP 1880-2024 | Central, general from 1970 | **1970: 22.3 (1969) to 38.6** |
| Japan | FPP 1875-2024 | Central, general from 1960 | 1960: 8.0 against 10.4 |

HPD and FPP mostly match before 1950, so are not independent. Coverage comes from [IMF WP/10/245](https://www.imf.org/external/pubs/ft/wp/2010/wp10245.pdf), Appendix Table 1. FPP's [appendix](https://www.imf.org/external/datamapper/fpp/appendix%20of%20data%20sources.pdf) uses general government "when available" but lacks its country tables, so FPP switch years are inferred from where it starts tracking GDD or leaves HPD.

**Don't use the IMF series for Australia before 1950.** HPD gives 120.3% for 1901, FPP 46.8%. HPD falls from 120.1% (1913) to 51.2% (1917) while recorded Commonwealth plus State debt rose from £313m to £534m. For 1950 both give 57.1%, against 107.4% in [RBA Table 2.19](https://www.rba.gov.au/statistics/xls/op8/2-19.xls). These rows are marked `no`. I found no usable ratio for 1901-49; the repo has the debt in pounds.

Other warnings:
- **UK 1950:** 216.9% (FPP), 179.9% (GDD), 200.6% (Bank of England, 1949/50).
- **New Zealand 1950:** 121.0% (HPD), 89.0% (GDD). FPP has an unexplained hump in 1968-71, so I avoided it.
- **Japan and Norway 2024:** the IMF's October 2026 outlook differs: Japan 213.6 against 236.7, Norway 52.8 against 42.7. Don't add 2025 from it.
- **Missing:** US 1835-36, Norway 1940-45, Japan 1945.

## 2. Prices (`prices-long-run.csv`)

2015=100, with published values kept.

| Country | Years | Joins and overlap |
|---|---|---|
| Australia | 1901, 1912-2025 | See section 3 |
| New Zealand | 1914-2025 | None. 1914-24 rest on one or two quarters a year |
| United Kingdom | 1800-2025 | RPI to 1987, CPI from 1988, joined at 1988. RPI has since risen 35% more than CPI |
| United States | 1774-2024 | Williamson to 1954, OECD from 1955. Ratio steady within 0.3% over 1955-2016 |
| Canada | 1914-2025 | None. Within 0.7% of OECD |
| Norway | 1865-2025 | None. One decimal place, so early values are good to about 3% |
| Japan | 1955-2025 | Nothing earlier found |

- **OECD and IMF annual figures for New Zealand before 1926 are wrong.** Quarters with no data are stored as zero and averaged in: 1915 shows 0.356, but its one real quarter is 1.424. I averaged only real quarters.
- **OECD's UK series is RPI until 1987**, then not quite the CPI. I used ONS.
- **US 2025 is missing:** OECD has no October 2025 value and no annual average.

## 3. Australia, 1912-1922

The ABS long-term retail price index (1945=100) covers this. The ABS site is offline until 4 January 2027, so every value is **extract only**; check against the [ABS table](https://www.abs.gov.au/statistics/detailed-methodology-information/concepts-sources-methods/consumer-price-index-concepts-sources-and-methods/2018/historical-background):

1901: 47; 1912: 59; 1913: 59; 1914: 61; 1915: 70; 1916: 71; 1917: 75; 1918: 80; 1919: 91; 1920: 103; 1921: 90; 1922: 87.

**Agreement with the RBA index.** Over 34 of the 39 years 1922-60, ABS divided by RBA stays between 44.4 and 45.5 to 1947 (about 1% either way, close to rounding), then 45.8 to 46.1. The ABS changed its mix of indexes there. The join uses the 1923-32 average, 44.93.

This is not independent: the RBA uses the same C Series to mid-1948 (extract only). The A Series, used to 1914, covered only food, groceries and rent, so 1912-14 is weaker. RBA 1922 is three quarters.

## 4. Purchasing power (`ppp.csv`)

OECD purchasing power parities for GDP and World Bank market exchange rates, all seven countries, 1960-2025. World Bank parities equal OECD's. The choice matters: in 2025 Japan's parity is 97 yen per dollar, the market rate 150. Neither file goes before 1960.

## 5. Licences

| Source | Terms | Flag |
|---|---|---|
| JST | "Creative Commons Attribution-NonCommercial-ShareAlike 4.0" ([page](https://www.macrohistory.net/database/)) | **Non-commercial and share-alike. Avoid** |
| IMF | Users may "publish, distribute, and use Data" with attribution; "For any potential commercial reuse of IMF Data, email copyright@imf.org" ([terms](https://www.imf.org/en/about/copyright-and-terms/index.md)) | **Commercial use needs permission.** Bars automated bulk download without permission; state any transformation |
| Bank of England dataset (US prices to 1954) | "for personal use or internal use within an individual organisation for non-commercial purposes" ([legal](https://www.bankofengland.co.uk/legal)) | **Don't publish without permission.** Williamson's own terms not found |
| RBA | "Creative Commons Attribution 4.0", excluding third-party material ([notice](https://www.rba.gov.au/copyright/)) | Table G1 is credited "ABS / RBA", so ABS terms apply too |
| ABS | "Creative Commons Attribution 4.0 International" (extract only) | Attribution |
| ONS | "Open Government Licence" ([terms](https://www.ons.gov.uk/help/terms-conditions)) | Attribution |
| OECD | "for any purpose, even for commercial use" (extract only, March 2024 page) | Attribution |
| World Bank | "Creative Commons Attribution 4.0" (extract only) | Exchange-rate series may carry other terms; unchecked |
| Statistics Canada | "use, reproduce, publish, freely distribute, or sell" (extract only) | Attribution |
| Statistics Norway | CC BY 4.0 (extract only) | Attribution |

**To fix the gaps**, allow `download.bls.gov` (public US prices from 1913, replacing the Bank of England rows) and `www.stat.go.jp` (Japan from 1947).

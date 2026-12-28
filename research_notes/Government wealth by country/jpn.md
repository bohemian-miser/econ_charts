# Japan: general government balance sheet

"Read" means I opened the source. "Extract only" means I saw it only in a search result: kantei.go.jp, mof.go.jp, ndl.go.jp and imf.org are blocked from this session. Yen trillion.

## Two dates are mixed in the OECD figures
The OECD's **financial** figures for Japan are for the **end of the fiscal year (31 March of the next year)**. Its **non-financial** figures are for 31 December. The OECD files don't say so; I inferred it by matching them to the Cabinet Office tables. "2025" is therefore March 2026.

| Net financial position | 2010 | 2023 | 2024 | 2025 |
|---|---|---|---|---|
| OECD | -516.8 | -578.2 | -532.9 | -413.7 |
| Cabinet Office, 31 March following ([FY2025 table 6(3)](https://www.esri.cao.go.jp/jp/sna/data/data_list/kakuhou/files/2025/tables/2025ss63_jp.xlsx), read) | -525.2 | -583.3 | -538.2 | -413.3 |
| Cabinet Office, 31 December ([FY2024 closing balance sheet](https://www.esri.cao.go.jp/jp/sna/data/data_list/kakuhou/files/2024/tables/2024si3_jp.xlsx), read) | -537.1 | -645.0 | -559.2 | not on the FY2025 page yet |

## Cross-check
Official net worth, 31 December (same FY2024 table, read), against OECD non-financial plus OECD financial:

| | 2009 | 2023 | 2024 |
|---|---|---|---|
| Total assets, official | 1,275.6 | 1,760.1 | 1,868.7 |
| Liabilities, official / OECD | 998.1 / 886.1 | 1,446.3 / 1,354.0 | 1,441.6 / 1,298.4 |
| Net worth, official | 277.5 | 313.8 | 427.1 |
| Net worth, OECD parts added | 295.6 | 380.7 | 453.4 |
| Gap | +7% | +21% | +6% |

- **Net worth gap:** the date mismatch above explains most of it. Non-financial assets match exactly.
- **Liabilities gap (6-11%):** the OECD figures we hold are consolidated, so debts between parts of government are removed (about 123 in 2025). Unconsolidated OECD figures are within about 1.5% of the Cabinet Office's March figures. Net worth is not affected.

**Recommendation:** use the Cabinet Office December series (1994-2024) for the chart. It has one date and one method, and starts ten years earlier than the OECD financial data.

## Gap filled
`jpn-early-balance-sheet.csv` (all read) holds four series:
- **A**, 1969-1998: old standard (1968 SNA)
- **B**, 1980-2009: 1993 SNA
- **C**, 1994-2024: current standard (2008 SNA)
- **D**, March 1995 to March 2004: financial only, on the OECD's date basis

**Do not join them.** For December 1994, net worth is 426 in A, 333 in B and 557 in C. Non-financial assets are 429 in B and 651 in C. Fixed assets account for 135 of that rise and land for 84. The newer standard added defence equipment and research (read: [Cabinet Office, 2016](https://www.esri.cao.go.jp/jp/sna/seibi/2008sna/pdf/20160915_2008sna.pdf)), but I found no official breakdown of the full revision.

## What is counted
- **Social security funds: yes.** They include the public pension accounts and the GPIF investment fund (read: [glossary](https://www.esri.cao.go.jp/jp/sna/data/data_list/kakuhou/files/2024/sankou/pdf/term.pdf)). They held 445 of the 964 in financial assets at March 2026, 401 of it in public pensions.
- **Postal savings: no.** Japan Post and the old postal savings agency are classed as public corporations. So is the Fiscal Loan Fund, which postal savings historically financed (read: [classification table](https://www.esri.cao.go.jp/jp/sna/data/data_list/kakuhou/files/2025/sankou/pdf/bunrui.pdf)).
- **Bank of Japan: no.** It is a public financial corporation, so the bonds it holds still count as government debt. It held 485.4, or 47.9%, of government bonds at March 2026 (extract only: Ministry of Finance holder tables, [this one](https://www.mof.go.jp/jgbs/reference/appendix/breakdown.pdf) or its companion holdings01.pdf). Combining the two would shrink that debt but add the Bank's own liabilities.
- **Pension promises: no.** Pension liabilities (F6) are zero, while pension fund assets are counted. This flatters Japan beside Australia, which records staff pensions as a liability.
- **Land: yes**, 244.1 in 2024. **Minerals:** the line shows zero.
- **Debt is at market value**, so rising interest rates shrink it.

The IMF put the wider public sector's net worth at about zero in 2017 (extract only, from a search that returned both the October 2018 Fiscal Monitor and [WP/19/212](https://www.elibrary.imf.org/view/journals/001/2019/212/article-A001-en.xml)).

## What moved the numbers
Amounts are read from the Cabinet Office tables; causes are sourced where shown.

1. **1986-1990, land gains of 79** (series B), then losses in every year to 2009.
2. **1987, shares up from 6.3 to 18.0** (series B). NTT listed in February 1987 (extract only: [NTT](https://group.ntt/jp/ir/shares/history.html)). The link is my inference.
3. **1990-2009, liabilities up from 301 to 1,019** (series B). One step was October 1998, when the state took over 16.0 of interest-bearing national railway debt (extract only: [House of Councillors research](https://www.sangiin.go.jp/japanese/annai/chousa/keizai_prism/backnumber/h19pdf/20074813.pdf)).
4. **2008, holding losses of 47** (series C), 39 of them on financial assets.
5. **2021-2024, net worth up from 145 to 427** (series C). Holding gains were 361, more than the whole rise. They include 103 from the falling market value of government debt. Little of this is repayment.

## Governments
`jpn-governments.csv` lists 25 changes. All are extract only. Dates are from kantei.go.jp except 1955 and Hata in 1994, which are from Wikipedia.
- Pre-war "non-party" labels and post-war party names rest mainly on Wikipedia, not the kantei.go.jp pages. Kato Tomosaburo (1922) was an admiral whose cabinet had Seiyukai support.
- Consecutive non-party cabinets (1912-18, 1922-24, 1932-46) are one row each. Shidehara (1945-46) falls in the last of these.
- Yamagata's non-party cabinet was in office at the start of 1900, so there is no 1900 row for it.
- 1955 is a merger, not a change of prime minister.

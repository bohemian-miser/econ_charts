# United Kingdom (gbr)

£ billion, end of calendar year, current prices. I read every source myself except those marked "extract only".

## Main point
UK net worth in the OECD data **leaves out unfunded public service pensions** (NHS, teachers, civil service, armed forces). Counting them moves 2024 from about -£580bn to about -£1,800bn.

## 1. Cross-check: OECD against ONS National Balance Sheet (NBS)
ONS December 2026 edition, Table 7 [1].

| Year | Total assets OECD / ONS | Liabilities OECD / ONS | Net worth OECD / ONS |
|---|---|---|---|
| 2007 | 901 / 923 | 781 / 835 | +120 / +88 |
| 2010 | 1,164 / 1,190 | 1,400 / 1,460 | -236 / -271 |
| 2022 | 1,943 / 1,981 | 2,503 / 2,620 | -560 / -638 |
| 2024 | 2,094 / 2,131 | 2,675 / 2,800 | -581 / -668 |

- **Net worth gap: land.** Financial net worth is identical in these years. The OECD file holds the ONS December 2025 land figures [2]; ONS has since cut 2024 land from 384 to 304. It cites new source data [3].
- **Liabilities gap: netting.** OECD cancels debts between parts of government; ONS does not. This does not affect net worth.
- OECD has no 2025 net worth yet; ONS has -676.

## 2. What makes it hard to compare

**Pensions.** ONS says unfunded obligations are "contingent" and "not recorded" in the core accounts [4]. The shortfall in the funded local government scheme is included.

| Measure | Covers | Unfunded pensions | Gilts valued at | Net worth |
|---|---|---|---|---|
| NBS general government [1] | central + local | no | market | -668 (2024) |
| IMF-basis general government [5] | same, plus more PPPs | yes, 1,365 | market | -1,803 (2024) |
| NBS public sector [1] | plus public non-financial corporations | no | market | -374 (2024) |
| Newer public sector net worth, excl. banks [6] | plus Bank of England, funded pension schemes | no | face | -684 (2024) |
| Whole of Government Accounts [7] | public sector, accounting rules | yes | amortised cost | -2,547 (31 March 2025) |

The Whole of Government Accounts show assets 2,785, liabilities 5,332 and net pension liability 1,396 (31 March 2025). Their auditor disclaimed an opinion (extract only).

**NBS against the newer measure.** They differ on coverage, revisions and gilt valuation [8]. For general government alone, 2020 is -1,339 (NBS) but -496 (newer measure); 2024 is -668 but -911.

**Land.** Included since the 1995 start, but mostly as a residual: property value less building value [9]. Land under local roads is priced directly, at £1.1m a hectare in built-up areas, possibly too high, ONS says [10].

**Minerals and heritage.** Not visible: land is the only natural resource shown. ONS says mineral data are limited [8] and it has no source for public valuables [5]. I found no sovereign wealth fund line.

**Public companies and council housing.** These sit outside general government, which holds only an equity stake. NBS public sector net worth was 301 higher than general government in 2025.

**Breaks**
- **2004:** Network Rail counted in central government from April 2004 [11].
- **2008-2010:** Northern Rock and Bradford & Bingley entered the public sector in 2008 and central government in 2010 [5]. OECD loan assets jump from 44 to 135 in 2010. RBS and Lloyds appear only as shares.
- **Housing associations:** never in general government. English ones left the public sector on 16 November 2017, cutting public sector net debt by 65.5 [12].
- **Privatisations:** mostly before 1995, so outside the series. Net proceeds were about £50bn from 1979-80 to 1992-93 (Hansard, extract only).

**Edition risk.** Net worth for 2004 was +294 in the 2013 edition [13], +337 in the 2014 edition and +61 now. Never splice editions.

## 3. What moved the numbers
OECD net worth changes; borrowing and revaluation from ONS IMF-basis tables [5].

1. **2007 to 2011, +120 to -477.** Borrowing of 133, 208, 105 and 171 in 2008-2011. Land also fell from 187 to 112 in 2008.
2. **2016, -680 to -847.** Mostly gilt prices: revaluation added 201 to debt; borrowing was 86.
3. **2020, -852 to -1,263.** Borrowing 317, plus 158 of gilt revaluation.
4. **2022, -1,138 to -560.** Not a real improvement. The market value of debt fell 817 through revaluation while government still borrowed 158. Debt at face value rose. Cause: higher interest rates (IFS, extract only).
5. **Bank rescue.** £45.5bn went into RBS; the last shares were sold on 30 May 2025, about £10.5bn short [14].

## 4. Governments
`gbr-governments.csv` follows the prime minister's party. Only 2010 and 2024 exact dates were read on gov.uk; **all other days are extract only**, because the parliament.uk hosts were refused. Gov.uk confirms the years, except that it lists MacDonald as Labour throughout 1929-35; I split out the 1931 National Government. The 1916 and 1940 coalitions did not change the prime minister's party. Burnham replaced Starmer on 20 July 2026 (extract only), same party.

## 5. Before 1995
`gbr-early-net-worth.csv`. No continuous official series found.
- **1957-1975, selected years:** published central and local net worth, which I summed: -7 (1957), +10 (1966), +91 (1975). The 1957-1966 set is academic work reprinted officially.
- **1987-1994:** central government only from the 2013 edition, plus general government *financial* net worth from the 2026 edition.

Definitions differ from today's. Show as separate points, not joined.

## Sources
1. https://www.ons.gov.uk/economy/nationalaccounts/uksectoraccounts/datasets/thenationalbalancesheetestimates (Tables 7, 13)
2. Same dataset, previous version v12 (2025), Table 7
3. https://www.ons.gov.uk/economy/nationalaccounts/uksectoraccounts/bulletins/nationalbalancesheet/2026
4. https://www.ons.gov.uk/economy/governmentpublicsectorandtaxes/publicsectorfinance/methodologies/pensionsinthepublicsectorfinancesamethodologicalguide
5. https://www.ons.gov.uk/economy/governmentpublicsectorandtaxes/publicsectorfinance/datasets/internationalmonetaryfundsgovernmentfinancestatisticsframeworkinthepublicsectorfinancesappendixe (BS-GG, SO-GG, SOEF-GG, Notes 10, 14, 30)
6. https://www.ons.gov.uk/economy/governmentpublicsectorandtaxes/publicsectorfinance/datasets/publicsectornetworthappendixo (Summary)
7. https://assets.publishing.service.gov.uk/media/6a326e66c6e94f095f3ef936/HMT_Whole_of_Gov_Accounts_2024-25_Web_Accessible.pdf (Statement of Financial Position, p. 79; reconciliations, pp. 208-212)
8. https://ons.gov.uk/economy/governmentpublicsectorandtaxes/publicsectorfinance/methodologies/widermeasuresofthepublicsectorbalancesheetpublicsectornetworth
9. https://www.ons.gov.uk/economy/nationalaccounts/uksectoraccounts/methodologies/nonfinancialbalancesheetqmi
10. https://www.ons.gov.uk/economy/nationalaccounts/uksectoraccounts/articles/improvingestimatesoflandunderlyingotherbuildingsandstructuresinthenationalbalancesheetuk/2022
11. https://www.bankofengland.co.uk/statistics/articles/2015/changes-to-bank-of-england-statistics-following-network-rail---bankstats-article
12. https://www.ons.gov.uk/economy/governmentpublicsectorandtaxes/publicsectorfinance/bulletins/publicsectorfinances/november2017
13. https://www.ons.gov.uk/economy/nationalaccounts/uksectoraccounts/bulletins/nationalbalancesheet/2013-08-15 (Table 7)
14. https://www.gov.uk/government/news/government-completes-exit-from-natwest--2

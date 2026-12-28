# Norway: general government balance sheet

"Read" means I opened the source. "Extract only" means I saw it only in a search result: www.ssb.no, regjeringen.no, nbim.no and imf.org are blocked from this session. NOK billion, year-end, unless stated.

## Cross-check
Official source, read: Statistics Norway StatBank [table 07511](https://data.ssb.no/api/pxwebapi/v2/tables/07511/metadata?lang=en), general government, stocks.

| Year | Assets, official / OECD | Liabilities, official / OECD | Net financial assets, official / OECD |
|---|---|---|---|
| 2008 | 4,669 / 4,669 | 1,428 / 1,428 | 3,241 / 3,241 |
| 2023 | 20,822 / 20,837 | 2,607 / 2,603 | 18,215 / 18,235 |
| 2024 | 25,482 / 25,500 | 3,231 / 3,227 | 22,251 / 22,272 |
| 2025 | 27,064 / 27,067 | 3,463 / 3,472 | 23,601 / 23,596 |

All gaps are under 0.3%. This is weak confirmation, because the OECD data come from the same statistics office. I found no official net worth figure that includes non-financial assets.

## The oil fund in the OECD numbers
- The Government Pension Fund Global is **inside** general government. So is the smaller Government Pension Fund Norway. Extract only: [SSB, about the statistics](https://www.ssb.no/en/offentlig-sektor/offentlig-forvaltning/statistikk/offentlig-forvaltnings-fordringer-og-gjeld).
- It has no line of its own. It is spread across listed shares (16,339 in 2025, OECD F511), debt securities (5,932, F3), and smaller amounts in other items. Those lines also contain other state holdings.
- The fund was worth just under 21,300 at the end of 2025 (extract only: [white paper Meld. St. 7, 2025-26](https://www.regjeringen.no/en/documents/meld.-st.-7-2025-2026/id3155109/?ch=1)). That is about 90% of net financial assets (my division).
- Repo borrowing by the fund counts as government debt (extract only: SSB archive releases, [2009](https://www.ssb.no/en/offentlig-sektor/statistikker/offogjeld/arkiv/2009-12-16?fane=om) or nearby; exact page not confirmed). Gross liabilities therefore overstate borrowing to pay for government.

## Gap filled: non-financial assets
`nor-nonfinancial.csv` gives general government **fixed assets** for 1970-2025 from [table 09181](https://data.ssb.no/api/pxwebapi/v2/tables/09181/metadata?lang=en) (read): 517.5 in 1995, 3,547.6 in 2024 and 3,821.3 in 2025. Figures after 2024 are preliminary.

This is **not total non-financial assets**. It covers buildings, roads, equipment, defence and intellectual property. It leaves out land, inventories and oil and gas in the ground. Adding it to net financial assets gives a partial figure, not net worth. For 2024 the sum is about 25,799 (my addition).

## What makes comparison hard
1. **No land.** Australia and Japan count it. Norway's partial total is understated beside theirs.
2. **No oil and gas reserves.** Statistics Norway publishes no valuation of them (extract only: [Notater 2017/24](https://www.ssb.no/energi-og-industri/artikler-og-publikasjoner/_attachment/311820?_ts=15c9b48c6e8)). When oil is sold and the money goes to the fund, the chart shows new wealth. Part of it is one asset turned into another.
3. **Staff pensions are not a liability.** The OECD file has no pension liability (F6) for Norway. Australia's has A$434 billion for 2023. The Norwegian central government staff scheme is unfunded, pay-as-you-go (extract only: [Statistics Norway letter to the UN](https://unstats.un.org/unsd/sna1993/fspr/Norway.pdf), old and undated in the extract).
4. **State pension promises are also outside.** Earned National Insurance old-age rights are put at about 11,496 (extract only, year unclear: [National Budget 2027](https://www.regjeringen.no/en/whats-new/a-responsible-budget-that-keeps-norway-secure-in-uncertain-times/id3174614/)).
5. **Public companies** are outside the sector, but the state's shares in them are financial assets. The IMF says the state's direct oil and gas licences are included in government equity (extract only: [WP/18/190](https://www.elibrary.imf.org/view/journals/001/2018/190/article-A001-en.xml)).
6. **Breaks.** The financial series starts in 1995. In 2010 central government fixed assets fell from 663 to 564 and local rose from 614 to 783, when about 17,000 km of roads moved to the counties (extract only: [NVA](https://nva.sikt.no/registration/0198cc3e76b9-49375d1e-d4f0-479d-a20e-79f9fd3644e1)). The combined total is unaffected.

The IMF put public sector net worth at about 340% of mainland GDP in 2017 (extract only, WP/18/190). That is a wider measure: it includes oil in the ground and public companies.

## What moved the numbers
Amounts read from table 07511: "net lending" is saving, "net revaluations" is price and currency change.

1. **2023-24, +7,231 in net financial assets.** Revaluations were 5,712 of it. SSB cites a weaker krone and rising securities prices (extract only: [Huge holding gains](https://www.ssb.no/en/nasjonalregnskap-og-konjunkturer/finansregnskap/statistikk/finansielle-sektorregnskaper/articles/huge-holding-gains)).
2. **2022, record saving of 1,451, offset by revaluations of -1,066.** The saving came from high gas prices (extract only: [SSB](https://www.ssb.no/en/offentlig-sektor/offentlig-forvaltning/statistikk/offentlig-forvaltnings-inntekter-og-utgifter/articles-for-general-government-revenue-and-expenditure/soaring-revenues-caused-by-high-gas-prices)).
3. **2013-15, revaluations of +3,046**, against saving of 791. I did not find a source for the cause.
4. **2008, revaluations of -524**, almost cancelled by saving of 475. Listed shares lost 646. Cause: the financial crisis (extract only: SSB archive releases, [2009](https://www.ssb.no/en/offentlig-sektor/statistikker/offogjeld/arkiv/2009-12-16) or nearby; exact page not confirmed).

Because the fund is held abroad, a falling krone raises Norway's wealth in kroner without raising it in dollars.

## Governments
`nor-governments.csv` lists 33 changes of the prime minister's party. All are extract only, from regjeringen.no.
- The Liberals (Johannes Steen) were in office in 1900, so there is no 1900 row.
- Coalitions are listed under the prime minister's party.
- Government pages and the summary table disagree on Løvland (28 or 23 October 1907), Lyng (appointed 27, in office 28 August 1963) and Solberg (the table says 13 October 2013; I used 16 October, when Stoltenberg's term ends).
- The Nygaardsvold row runs through the 1940-45 occupation; no row marks the occupation regime.

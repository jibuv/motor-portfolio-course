# The Forum: source log

Every quote used in the case files (`src/content/forum/cases_1.js`, `cases_2.js`, `cases_3.js`)
was read on the page at the URL given, on **2026-12-13**, by fetching the page (HTML or PDF) and
reading its text. Quotes are copied exactly; where a quote in a question is a fragment, the full
sentence it comes from is given here. Figures used in a question appear on the same page.
`tests/unit/content/forum/cases.test.js` checks that every quoted span in a question prompt, and
every source URL, appears in this log.

Cases are numbered 1 to 20 across the five case files (question ids in brackets).

| Case | Case file | Title | Questions | Source(s) |
|---|---|---|---|---|
| 1 | 1 | The worst year on record, in pence per pound | case1-q1, q2 | S1 |
| 2 | 1 | Claims ratio plus expense ratio | case1-q3, q4 | S2 |
| 3 | 1 | Gross and net in Ireland | case1-q5, q6 | S3 |
| 4 | 1 | Written premium is not a loss ratio | case1-q7 | S2 |
| 5 | 2 | Severity, frequency and the rate taken | case2-q1, q2 | S4 |
| 6 | 2 | Rate that earns later | case2-q3, q4 | S5, S4 |
| 7 | 2 | The 2022 squeeze | case2-q5 | S2 |
| 8 | 2 | Cuts that bite two years on; a forecast missed | case2-q6, q7 | S6 (and S1 for the forecast, named in the prompt) |
| 9 | 3 | Claims cost per policy | case3-q1, q2 | S2 |
| 10 | 3 | Bodily injury: fewer, dearer, not finished | case3-q3, q4 | S2 |
| 11 | 3 | Theft | case3-q5, q6 | S2 |
| 12 | 3 | Replacement cars, cycle times, and two figures for one quarter | case3-q7, q8, q9 | S7 |
| 13 | 4 | Growing short of the target | case4-q1, q2 | S4 |
| 14 | 4 | A slowed funnel; a mix that flatters | case4-q3, q4 | S5 |
| 15 | 4 | A bank partner; reported against underlying | case4-q5, q6 | S8 |
| 16 | 4 | Ghost broking | case4-q7 | S9 |
| 17 | 5 | Test-Achats | case5-q1, q2 | S10 |
| 18 | 5 | The end of price walking | case5-q3, q4, q5 | S11, S12 |
| 19 | 5 | Fair value is more than price | case5-q6, q7 | S12, S13 |
| 20 | 5 | Judging a remedy | case5-q8, q9 | S12 |

---

## S1. EY, UK motor insurance results analysis (December 2024)

- URL: https://ey.com/en_uk/newsroom/2024/12/ey-s-uk-motor-insurance-results-analysis
- Title on page: "EY’s UK Motor Insurance Results Analysis" (press release)
- Publisher: EY (UK newsroom)
- Read: 2026-12-13
- Quotes used:
  - "UK motor insurers paid out 93p in claims and expenses for every £1 in consumer premiums (compared to £1.13 paid out for every £1 in 2023)" (case1-q1)
  - "A Net Combined Ratio (NCR) of 93% is forecast for 2024, following 2023’s loss-making NCR of 112.7% – the worst year on record for motor insurers." (figure 112.7% used in case1-q1 and q2; 93% forecast used, unquoted, in case2-q7)
  - Note to editors: "*NCR is calculated by ratio of claims paid out divided by premiums received, excluding investment returns and/or any other income streams." (case1-q2 quotes "claims paid out divided by premiums received, excluding investment returns and/or any other income streams.")

## S2. FCA, Motor insurance claims analysis, multi-firm review (July 2025)

- URL: https://www.fca.org.uk/publication/multi-firm-reviews/motor-insurance-claims-analysis-multi-firm-review-2025.pdf
- Landing page (also read): https://www.fca.org.uk/publications/multi-firm-reviews/motor-insurance-claims-analysis (first published 22/07/2025)
- Publisher: Financial Conduct Authority (UK)
- Read: 2026-12-13
- Quotes used:
  - "Expense ratios averaged between 20% and 23% over the reporting period with more volatility in claims ratios which ranged from 67% to 93% over the period." (case1-q3)
  - "Where the sum of claims ratio and expense ratio exceeds 100% in a year, a firm will be making an underwriting loss." (basis of case1-q3's model answer)
  - "For example, profit commissions on reinsurance contracts, fees and charges including credit hire referrals and premium finance." (case1-q4, explain quotes "profit commissions on reinsurance contracts, fees and charges including credit hire referrals and premium finance.")
  - "This additional income ranged from 9% to 13% of earned premiums across the reporting periods and largely covered the underwriting losses or accounted for the bulk of the profit made from motor insurance by most of the firms in our sample." (case1-q4 quotes "ranged from 9% to 13% of earned premiums across the reporting periods and largely covered the underwriting losses")
  - "This does not include investment income." (case1-q4)
  - "This means that firms incurred almost £400 of claims costs per motor policy in 2023." (case1-q7 quotes "firms incurred almost £400 of claims costs per motor policy in 2023")
  - Table note: "The claims costs (based on claims notified in the period) will include reserves for claims not yet settled." (case1-q7 explain quotes "based on claims notified in the period")
  - Table note: "Average written premium is net of Insurance Premium Tax (IPT)." (case1-q7, option on tax)
  - "The increase in average premiums in 2023 lagged behind the trend of significantly increasing claim costs we saw in 2022." (case2-q5)
  - Per-policy table (2019 to 2023): average written premium £443, £440, £418, £427, £545; claims frequency 12.8%, 9.5%, 10.6%, 11.6%, 11.9%; average claim cost £2,410, £2,476, £2,629, £3,106, £3,293; claims cost per policy £309, £236, £278, £360, £391. (case1-q7, case2-q5, case3-q1, q2)
  - "The insurers in our survey reported that overall claims frequency dropped from 12.8% in 2019 to 11.9% in 2023 (a 7% reduction)." (case3-q1 quotes "overall claims frequency dropped from 12.8% in 2019 to 11.9% in 2023 (a 7% reduction).")
  - "However, the average claim cost increased by 37% over the same period (from £2,410 in 2019 to £3,293 in 2023), resulting in claims cost per policy increasing from £309 in 2019 to £391 in 2023." (case3-q2 quotes from "the average claim cost increased by 37% over the same period (from £2,410 in 2019 to £3,293 in 2023), resulting in claims cost per policy increasing from £309 in 2019 to £391 in 2023.")
  - "This smaller increase is due to a reduction in the number of bodily injury claims being more than offset by a larger rise in the average cost of claims." (case3-q3 quotes "a reduction in the number of bodily injury claims being more than offset by a larger rise in the average cost of claims.")
  - Bodily injury table: number of claims 291,741 (2019) to 172,243 (2023), (41%); average claim cost £9,295 to £16,803, 81%; total claims cost £2.7bn to £2.9bn, 7%. (case3-q3)
  - "Large bodily injury claims often take much longer to develop and settle, so the costs may be understated for more recent years." (case3-q4)
  - "Average claims costs increased by 49% from £7,013 in 2019 to £10,420 in 2023, partly due to the increase in vehicle values reported by firms." (case3-q6 quotes "Average claims costs increased by 49% from £7,013 in 2019 to £10,420 in 2023")
  - "However, given the overall increase in number of policies, theft claims frequency only increased by 14% (or 0.03 percentage points) from 0.19% in 2019 to 0.22% (1 claim for every 454 policies) in 2023." (case3-q6 quotes "theft claims frequency only increased by 14% (or 0.03 percentage points) from 0.19% in 2019 to 0.22%")
  - "Together, this amounts to a 70% increase in claim cost per policy from £13.52 to £22.95." (case3-q5)

## S3. Central Bank of Ireland, seventh Private Motor Insurance Report of the NCID (press release, 31 October 2025)

- URL: https://www.centralbank.ie/news/article/press-release-central-bank-of-ireland-publishes-seventh-annual-private-motor-insurance-report-31-october-2025
- Title on page: "Central Bank of Ireland publishes seventh annual Private Motor Insurance Report of the National Claims Information Database"
- Publisher: Central Bank of Ireland
- Read: 2026-12-13
- Quotes used:
  - "Combined Operating Ratio (COR) was 95% gross and 99% net of reinsurance." (case1-q5, case1-q6)

## S4. Progressive, Letter to Shareholders, second quarter 2023 (in the Q2 2023 report)

- URL: https://s202.q4cdn.com/605347829/files/doc_financials/2023/Q2/q2-23-Progressive.pdf
- Publisher: The Progressive Corporation (US)
- Read: 2026-12-13
- Quotes used:
  - "In addition, personal auto loss severity was up about 12% over the second quarter last year, which contributed to the increase in loss costs." (case2-q1 quotes "personal auto loss severity was up about 12% over the second quarter last year")
  - "We also experienced a modest year-over-year increase in frequency of about 1%." (case2-q1)
  - "We estimate our countrywide personal auto rate increases to be about 7% in the second quarter and about 11% YTD." (case2-q2)
  - "In addition, approximately 90% of our Commercial Lines policies are written on an annual term, so it will take time for the full effect of those rate changes to be reflected in our results." (case2-q4 quotes from "approximately 90% of our Commercial Lines policies are written on an annual term, so it will take time for the full effect of those rate changes to be reflected in our results.")
  - "For the second quarter, Personal Lines NPW were up 22% over the same period last year, with PIF growth up 13%." (case4-q1)
  - "Our second quarter Personal Lines CR was 99.5, bringing our YTD CR to a 99.1, which did not meet our stated enterprise goal of a calendar year 96 CR." (case4-q2)
  - "Following the first quarter profitability performance, we pulled back our media spend in the second quarter, which had about a 2 point favorable impact on our Personal Lines CR for the second quarter." (case4-q2 explain quotes "we pulled back our media spend in the second quarter, which had about a 2 point favorable impact on our Personal Lines CR for the second quarter.")

## S5. Progressive, Letter to Shareholders, third quarter 2023 (in the Q3 2023 report)

- URL: https://s202.q4cdn.com/605347829/files/doc_financials/2023/q3/interactive/assets/downloads/Progressive-2023-Q3.pdf
- Publisher: The Progressive Corporation (US)
- Read: 2026-12-13
- Quotes used:
  - "Countrywide, our personal auto loss ratio benefited by about five points of earnings from prior personal auto rate revisions." (case2-q3)
  - "We grew premiums despite an intended slowdown in new business applications, which dropped 15% for the quarter, compared to the same period in 2022." (case4-q3 quotes "We grew premiums despite an intended slowdown in new business applications, which dropped 15% for the quarter"; an option's why quotes "intended")
  - "Balancing the drop in new business volume, we continue to experience gains in our retention as our estimated policy life expectancy (PLE) for our personal auto products increased about 8% in the quarter." (case4-q3 quotes "our estimated policy life expectancy (PLE) for our personal auto products increased about 8% in the quarter.")
  - "Our Personal Lines policies in force grew 11% over the third quarter of 2022, to end the quarter at 25.5 million policies in force. NPW for the quarter were $12.7 billion and reflected a year-over-year increase of 23% for the quarter." (figures 11% and 23% used in case4-q3)
  - "Our distribution channels responded similarly to our actions to slow growth with both Agency and Direct new auto business applications down about 20% on a year-over-year basis for the quarter." (basis of an option's why in case4-q3)
  - "However, we experienced a more moderate increase in total commercial auto severity due to a shift in our mix of business." (case4-q4; in the PDF this sentence runs across a page break, between "our mix of" and "business.")

## S6. EY, latest motor insurance results analysis (July 2026)

- URL: https://www.ey.com/en_uk/newsroom/2026/07/ey-latest-motor-insurance-results-analysis
- Title on page: "EY’s motor insurance results analysis" (press release)
- Publisher: EY (UK newsroom)
- Read: 2026-12-13
- Quotes used:
  - "Following a profitable 2024 of 98% Net Combined Ratio (NCR), the market fell back into the red in 2025, with EY estimating a final NCR of 102%." (case2-q7 quotes "Following a profitable 2024 of 98% Net Combined Ratio (NCR)")
  - "The weaker outlook is being driven primarily by premium rate reductions since late 2024, which are now feeding through to earned premium, alongside continued claims inflation." (case2-q6)

## S7. Department for Transport, Motor Insurance Taskforce: Final Report and Actions (December 2025)

- URL: https://assets.publishing.service.gov.uk/media/6954d41b6a4ea67a402a835c/motor-insurance-taskforce-final-report.pdf
- Publisher: Department for Transport (UK Government), Crown copyright 2025
- Read: 2026-12-13
- Quotes used:
  - "The FCA’s analysis found that the cost of replacement vehicles rose considerably over the period, increasing by almost 50% from £473 million to £699 million, and contributing around 10% to the overall increase in the cost of claims between 2019 and 2023." (case3-q7 quotes "The FCA’s analysis found that the cost of replacement vehicles rose considerably over the period, increasing by almost 50% from £473 million to £699 million"; explain quotes "almost 50%")
  - "The length of repair times has also increased, with the FCA finding that lead times before work begins have doubled and repair times have increased by 36%, which mean that cars have to be hired for longer to meet consumers’ needs." (case3-q8 quotes "lead times before work begins have doubled and repair times have increased by 36%, which mean that cars have to be hired for longer to meet consumers’ needs.")
  - "The average annual premium paid by motorists fell by £56 between Q3 of 2024 and Q3 of 2025, from £607 to £551." (case3-q9)
  - "The average premium for Q3 2025 was £551, compared to £612 in the same quarter in 2024." (case3-q9; the report gives £607 and £612 for the same quarter on different pages, which is the point of the question)

## S8. IAG, FY24 Results announcement (21 August 2024, ASX release)

- URL: https://announcements.asx.com.au/asxpdf/20240821/pdf/066tqvnqgt12s5.pdf
- Title on page: IAG FY24 Results (dated 21 August 2024)
- Publisher: Insurance Australia Group (IAG), via the ASX announcements platform
- Read: 2026-12-13
- Quotes used:
  - "Key personal lines portfolios in this channel saw over 20% average premium increases, with stable renewal rates for home contents but modest declines in home and motor renewals." (case4-q5; "this channel" is New Zealand's bank partner distribution)
  - "The reported insurance margin was 11.2% (FY23: 7.7%) which included prior year net reserve releases." (case4-q6)
  - "The underlying insurance margin of 9.6% (FY23: 7.7%) benefitted from earned premium growth, a lower underlying loss ratio, and higher investment income." (figure 9.6% used in case4-q6)

## S9. FCA, Insurance and warranty scams (consumer page)

- URL: https://www.fca.org.uk/consumers/insurance-warranty-scams
- Title on page: "Insurance and warranty scams"
- Publisher: Financial Conduct Authority (UK); page first published 20/04/2016, last updated 19/05/2026
- Read: 2026-12-13
- Quotes used:
  - "Ghost brokers are criminals posing as legitimate insurance brokers. They sell fake or invalid insurance policies, often for cars, at seemingly cheap prices." (case4-q7)
  - "These fraudsters often use social media to target young drivers, producing fake documents that look very similar to the real thing." (case4-q7 quotes "These fraudsters often use social media to target young drivers")

## S10. Court of Justice of the European Union, Press release No 12/11: Judgment in Case C-236/09, Test-Achats (1 March 2011)

- URL: https://curia.europa.eu/jcms/upload/docs/application/pdf/2011-03/cp110012en.pdf
- Publisher: Court of Justice of the European Union (press and information; unofficial document for media use)
- Read: 2026-12-13
- Quotes used:
  - Headline: "Taking the gender of the insured individual into account as a risk factor in insurance contracts constitutes discrimination" (case5-q1)
  - "Consequently, the Court rules that, in the insurance services sector, the derogation from the general rule of unisex premiums and benefits is invalid with effect from 21 December 2012." (case5-q1 quotes "is invalid with effect from 21 December 2012.")
  - "Member States may allow such an exemption only if the unisex rule has not already been applied by national legislation." and "permit exemptions from the rule of unisex premiums and benefits" (case5-q2 quotes "the rule of unisex premiums and benefits")

## S11. FCA press release: FCA confirms measures to protect customers from the loyalty penalty in home and motor insurance markets (28 May 2021)

- URL: https://www.fca.org.uk/news/press-releases/fca-confirms-measures-protect-customers-loyalty-penalty-home-motor-insurance-markets
- Publisher: Financial Conduct Authority (UK); first published 28/05/2021 (with PS21/5)
- Read: 2026-12-13
- Quotes used:
  - "Many firms offer below-cost prices to attract new customers." (case5-q3)
  - "It is likely that firms will no longer offer unsustainably low-priced deals to some customers." (case5-q3)
  - Also read: "Insurers will be required to offer renewing customers a price that is no higher than they would pay as a new customer." and "The pricing, auto-renewal and data reporting remedies come into effect on 1 January 2022." (background for case 18)

## S12. FCA, EP25/2: An evaluation of our General Insurance Pricing Practices (GIPP) remedies (July 2025)

- URL: https://www.fca.org.uk/publication/corporate/ep25-2.pdf
- Publisher: Financial Conduct Authority (UK)
- Read: 2026-12-13
- Quotes used:
  - "Insurers were required to offer renewing customers a price no higher than what they would pay as a new customer." (case5-q4)
  - Table 1: pricing remedy implemented "1 January 2022" (date used in case5-q4)
  - "Before our reforms, new customers were paying an average of £20.76 more than existing customers." (case5-q4)
  - "After our reforms, we found that the price for new customers rose by £111.14 in absolute terms, but the price for existing customers increased by only £22.71 despite significant inflationary pressure on motor insurance prices." (case5-q4 quotes "rose by £111.14" and "by only £22.71")
  - "After GIPP, a new customer paid £569.38 on average and an existing customer paid £460.19, giving a difference of £109.19" and "Prior to GIPP, our sample indicates that a new motor customer paid £458.24 and an existing motor customer paid £437.48 on average, giving a difference of £20.76." (table in case5-q4)
  - "In the motor market, renewing customers pose significantly lower risks on average compared to new customers." (case5-q5)
  - "In the motor market, we observe an increase in compulsory excess levels after the GIPP reforms came into force, meaning firms are less willing to pay out for the same premium level." (case5-q6)
  - "However, we note that this is not a causal analysis, and the impact cannot be directly attributed to GIPP." (basis of case5-q6's explain)
  - "Our causal analysis estimated the impact of our reforms on prices, holding other factors that may influence prices (such as inflation) constant." (case5-q8)
  - "The average fall in prices for motor customers was calculated at £6.63 per policy." (case5-q8; in the PDF this sentence runs across a page break, between "was calculated" and "at £6.63 per policy.")
  - "The significant reduction in payouts, particularly in the motor market, post-2023 could be attributed to delays in claims payout settlement." (basis of case5-q9)
  - "Therefore, we anticipate that several claims from March 2023 onwards will not have been settled and are associated with a value of £0." (case5-q9 quotes "we anticipate that several claims from March 2023 onwards will not have been settled and are associated with a value of £0.")

## S13. FCA press release: FCA warns of impending Consumer Duty deadline (10 May 2023)

- URL: https://www.fca.org.uk/news/press-releases/fca-warns-impending-consumer-duty-deadline
- Publisher: Financial Conduct Authority (UK); first published 10/05/2023
- Read: 2026-12-13
- Quotes used:
  - "The Duty will mean that consumers should receive communications they can understand, products and services that meet their needs and offer fair value, and they get the customer support they need, when they need it." (case5-q7, from Sheldon Mills's remarks)
  - "The FCA has set out 4 key areas for firms to focus on which include collecting evidence that demonstrates products represent fair value and having clear oversight of actions to take if products do not provide fair value." (basis of case5-q7's explain)

---

## Sources tried and not used

Refused automated reading (HTTP 403 or a bot wall) on 2026-12-13, so not used:

- Association of British Insurers news pages (abi.org.uk): 403.
- Admiral Group results release and static files (admiralgroup.co.uk): 403, also through the web reader.
- Allstate investor static files (allstateinvestors.gcs-web.com): 403.
- Suncorp Group results news page (suncorpgroup.com.au): bot wall, empty page.
- Action Fraud (actionfraud.police.uk) and City of London Police (cityoflondon.police.uk) ghost-broking pages: 403.
- US SEC EDGAR filings (Progressive Exhibit 13 and earnings release): 403 for automated readers without a contact header; Progressive's own report PDFs were used instead.

Other: Direct Line Group's results pages now redirect to Aviva's home page (Direct Line was acquired), so its 2023 results could not be read and were not used; an MIB ghost-broking article returned 404; Businesswire (Allstate release) did not respond.

/**
 * cases_1.js — The Forum, case files 1 and 2: reading published motor ratios, and rate against
 * claims inflation. Every quote was read on the linked page on 2026-12-13 and is logged in
 * design/forum-sources.md. Figures are the page's own; rng only shuffles options.
 */

const case1SrcEy24 = { label: "EY, UK motor insurance results analysis (December 2024)", url: "https://ey.com/en_uk/newsroom/2024/12/ey-s-uk-motor-insurance-results-analysis" };
const case1SrcEy26 = { label: "EY, latest motor insurance results analysis (July 2026)", url: "https://www.ey.com/en_uk/newsroom/2026/07/ey-latest-motor-insurance-results-analysis" };
const case1SrcFcamfr = { label: "FCA, Motor insurance claims analysis, multi-firm review (July 2025)", url: "https://www.fca.org.uk/publication/multi-firm-reviews/motor-insurance-claims-analysis-multi-firm-review-2025.pdf" };
const case1SrcCbi = { label: "Central Bank of Ireland, seventh Private Motor Insurance Report, press release (31 October 2025)", url: "https://www.centralbank.ie/news/article/press-release-central-bank-of-ireland-publishes-seventh-annual-private-motor-insurance-report-31-october-2025" };
const case1SrcPgr2 = { label: "Progressive, Letter to Shareholders, second quarter 2023", url: "https://s202.q4cdn.com/605347829/files/doc_financials/2023/Q2/q2-23-Progressive.pdf" };
const case1SrcPgr3 = { label: "Progressive, Letter to Shareholders, third quarter 2023", url: "https://s202.q4cdn.com/605347829/files/doc_financials/2023/q3/interactive/assets/downloads/Progressive-2023-Q3.pdf" };

/** A choice question with shuffled options. */
function c1Choice(rng, q, options, answer) {
  return { ...q, format: "choice", options: rng.shuffle(options.map(([id, text, why]) => ({ id, text, why }))), answer };
}

// Case file 1: the headline ratios.

/** Case 1: EY's 2023 pay-out per pound, as a combined ratio. */
export function case1Q1() {
  return { id: "case1-q1", concept: "Reading a combined ratio from pay-out per £1", fromEpisode: 2, format: "numeric", source: case1SrcEy24, unit: "%", tolerance: 0.5,
    prompt: "EY wrote that “UK motor insurers paid out 93p in claims and expenses for every £1 in consumer premiums (compared to £1.13 paid out for every £1 in 2023)”. What was the 2023 net combined ratio, in %, to the nearest whole point?",
    answer: 113,
    explain: "Claims plus expenses over premium: £1.13 ÷ £1 = 113%. EY's exact figure is 112.7%: the market paid out about 13p more than it took in for every £1." };
}
/** Case 1: what a ratio above 100 means, on EY's definition. */
export function case1Q2(rng) {
  return c1Choice(rng, { id: "case1-q2", concept: "What a combined ratio above 100% means", fromEpisode: 2, source: case1SrcEy24,
    prompt: "EY defines its ratio as “claims paid out divided by premiums received, excluding investment returns and/or any other income streams.” With 2023 at 112.7%, which reading is right?",
    explain: "Above 100% means underwriting lost money: claims and expenses exceeded premium. The ratio leaves out investment returns and other income, so a firm's total profit can differ, but the underwriting itself made a loss." },
  [["loss", "Underwriting lost about 12.7p per £1 of premium, before any investment or other income", "Right: over 100 is an underwriting loss; the excluded income is separate."],
    ["profit", "Insurers made a 12.7% profit", "No: the ratio is costs over premium, so above 100 is a loss, not a profit."],
    ["total", "Insurers must have made an overall loss, whatever their other income", "Not necessarily: investment and other income are excluded from this ratio and may cover some of the gap."]], "loss");
}
/** Case 2: the lowest combined ratio in the year with a 93% claims ratio. */
export function case1Q3() {
  return { id: "case1-q3", concept: "Combined ratio = claims ratio + expense ratio", fromEpisode: 2, format: "numeric", source: case1SrcFcamfr, unit: "%", tolerance: 0,
    prompt: "The FCA reported: “Expense ratios averaged between 20% and 23% over the reporting period with more volatility in claims ratios which ranged from 67% to 93% over the period.” In the year with a 93% claims ratio, what is the lowest the combined ratio could have been (%)?",
    answer: 113,
    explain: "Combined ratio = claims ratio + expense ratio. The expense ratio was at least 20%, so 93 + 20 = 113% at the least: an underwriting loss, since the sum exceeds 100%." };
}
/** Case 2: what the FCA counted outside the underwriting result. */
export function case1Q4(rng) {
  const items = [["rics", "Profit commissions on reinsurance contracts", true], ["hire", "Credit hire referral fees", true], ["finance", "Premium finance charges", true],
    ["invest", "Investment income", false], ["claims", "Claims paid to policyholders", false]];
  return { id: "case1-q4", concept: "Income outside the underwriting result", fromEpisode: 2, format: "multiSelect", source: case1SrcFcamfr,
    prompt: "The FCA found that additional non-underwriting income “ranged from 9% to 13% of earned premiums across the reporting periods and largely covered the underwriting losses”. Which items did the FCA count in that income? Select all that apply.",
    options: rng.shuffle(items.map(([id, text, yes]) => ({ id, text, why: yes ? "Yes: the FCA lists it as non-underwriting income." : id === "invest" ? "No: the FCA says “This does not include investment income.”" : "No: claims are part of the underwriting result, not extra income." }))),
    answer: items.filter((i) => i[2]).map((i) => i[0]),
    explain: "The FCA's examples: “profit commissions on reinsurance contracts, fees and charges including credit hire referrals and premium finance.” Investment income was left out. A book that only breaks even thanks to fees is not making money from underwriting." };
}
/** Case 3: the cost of reinsurance in combined-ratio points. */
export function case1Q5() {
  return { id: "case1-q5", concept: "Gross versus net of reinsurance", fromEpisode: 2, format: "numeric", source: case1SrcCbi, unit: "points", tolerance: 0,
    prompt: "For Irish private motor in 2024 the Central Bank of Ireland reported: “Combined Operating Ratio (COR) was 95% gross and 99% net of reinsurance.” By how many points did reinsurance worsen the combined ratio?",
    answer: 4,
    explain: "Net minus gross: 99 − 95 = 4 points. In 2024 the reinsurance cost more than it recovered, so the insurers kept less of each euro of premium after paying for it." };
}
/** Case 3: reading the gap. */
export function case1Q6(rng) {
  return c1Choice(rng, { id: "case1-q6", concept: "What a net ratio above gross means", fromEpisode: 14, source: case1SrcCbi,
    prompt: "The Central Bank of Ireland, on Irish private motor in 2024: “Combined Operating Ratio (COR) was 95% gross and 99% net of reinsurance.” What is the fairest reading of the gap?",
    explain: "Net is after reinsurance. In a year with few large claims, reinsurers recover little, so the cost of protection shows as a worse net ratio. That is the price of cover against bad years, not proof that the cover is wasted." },
  [["price", "Reinsurance cost more than it recovered this year: the price of protection in a year without many large claims", "Right: net is after the reinsurers' share of premium and claims."],
    ["waste", "Reinsurance is wasted money and should be cancelled", "Too quick: one quiet year does not show the cover is poor value; it protects against bad years."],
    ["gross", "Gross is the insurer's own result, so ignore the net figure", "No: net is what the insurer keeps after reinsurance; gross is before it."]], "price");
}
/** Case 4: a written premium is not an earned loss ratio. */
export function case1Q7(rng) {
  return c1Choice(rng, { id: "case1-q7", concept: "Do not mix written premium with claims incurred", fromEpisode: 2, source: case1SrcFcamfr,
    prompt: "The FCA found that “firms incurred almost £400 of claims costs per motor policy in 2023” (£391), against an average written premium of £545. A colleague reports 391 ÷ 545 = 71.7% as the 2023 loss ratio. What is the problem?",
    explain: "The FCA's notes say the claims costs are “based on claims notified in the period” and include reserves, while the premium is the average written on policies sold. A loss ratio divides claims incurred by earned premium. 391 ÷ 545 = 71.7% is a rough pointer, not the loss ratio." },
  [["bases", "It divides claims per policy in force by written premium on policies sold, not by earned premium", "Right: different bases; a loss ratio needs earned premium."],
    ["fine", "Nothing: claims divided by premium is the loss ratio", "Not here: the premium is written, not earned, so the bases differ."],
    ["tax", "The premium should include Insurance Premium Tax", "No: the tax is not the insurer's income; the FCA quotes premium net of it, which is right."]], "bases");
}

// Case file 2: rate against claims inflation.

/** Case 5: loss-cost trend from severity and frequency. */
export function case2Q1() {
  return { id: "case2-q1", concept: "Loss-cost trend = severity × frequency", fromEpisode: 5, format: "numeric", source: case1SrcPgr2, unit: "%", tolerance: 0.15,
    prompt: "Progressive, Q2 2023: “personal auto loss severity was up about 12% over the second quarter last year” and “We also experienced a modest year-over-year increase in frequency of about 1%.” Roughly how much did loss cost per policy rise (%), to one decimal?",
    answer: 13.1,
    explain: "Loss cost = frequency × severity, so the changes multiply: 1.12 × 1.01 = 1.1312, a rise of about 13.1%." };
}
/** Case 5: does the rate keep up? */
export function case2Q2(rng) {
  return c1Choice(rng, { id: "case2-q2", concept: "Rate change against loss-cost trend", fromEpisode: 5, source: case1SrcPgr2,
    prompt: "In the same letter: “We estimate our countrywide personal auto rate increases to be about 7% in the second quarter and about 11% YTD.” Loss cost was rising about 13%. What follows?",
    explain: "Rate of about 11% so far this year against a loss-cost trend of about 13% means the margin is still being squeezed, and written rate only reaches results as it earns through. Progressive kept raising rates and slowed growth." },
  [["squeeze", "Rate is still short of the loss-cost trend, so the margin keeps shrinking until more rate is taken and earned", "Right: 11% of rate against about 13% of loss-cost growth."],
    ["ahead", "11% plus 7% is 18%, so rate is well ahead", "No: the 7% is part of the 11% year to date, not added to it."],
    ["done", "Any rate rise fixes the margin at once", "No: rate must at least match the trend, and it takes months to earn through."]], "squeeze");
}
/** Case 6: earning-through in the reported loss ratio. */
export function case2Q3(rng) {
  return c1Choice(rng, { id: "case2-q3", concept: "Earning-through of rate", fromEpisode: 5, source: case1SrcPgr3,
    prompt: "Progressive, Q3 2023: “Countrywide, our personal auto loss ratio benefited by about five points of earnings from prior personal auto rate revisions.” Why do earlier rate rises help this quarter?",
    explain: "A rate change applies to policies as they are written or renewed, and each policy's premium is earned day by day over its term. Rate written months ago is still being earned, so it keeps improving the loss ratio after the decision." },
  [["earn", "Premium is earned over each policy's term, so rate written in earlier months is still being earned now", "Right: written rate becomes earned rate over time."],
    ["back", "The new rates were charged back to old policies", "No: rates apply to new and renewing policies, not past ones."],
    ["claims", "Rate increases lower the number of claims", "No: the gain is in earned premium, not claim counts."]], "earn");
}
/** Case 6: how long annual policies take to carry a rate change. */
export function case2Q4(rng) {
  return c1Choice(rng, { id: "case2-q4", concept: "Annual terms and the earning lag", fromEpisode: 5, source: case1SrcPgr2,
    prompt: "Progressive, Q2 2023: “approximately 90% of our Commercial Lines policies are written on an annual term, so it will take time for the full effect of those rate changes to be reflected in our results.” A rate rise starts today on annual policies. When is it fully in earned premium?",
    explain: "It takes 12 months for every policy to renew on the new rate (fully written), and the last of those policies is earned over its own 12 months: about two years in all to be fully earned." },
  [["two", "After about two years: a year to write it into every policy, and a year to earn the last one", "Right: fully written after 12 months, fully earned after about 24."],
    ["now", "At once, from today's earned premium", "No: only policies written from today carry it, and they earn day by day."],
    ["one", "After exactly one year", "Not quite: after one year it is fully written, but the latest policies have barely started to earn."]], "two");
}
/** Case 7: the 2022 squeeze in the FCA's per-policy figures. */
export function case2Q5() {
  return { id: "case2-q5", concept: "Claims cost per policy against premium", fromEpisode: 5, format: "numeric", source: case1SrcFcamfr, unit: "%", tolerance: 0.2,
    prompt: "The FCA wrote: “The increase in average premiums in 2023 lagged behind the trend of significantly increasing claim costs we saw in 2022.” Its table shows claims cost per policy of £278 in 2021 and £360 in 2022, and average written premium of £418 and £427. By how much did claims cost per policy rise in 2022 (%), to one decimal?",
    picture: { kind: "table", title: "FCA sample of 12 firms", header: ["", "2021", "2022"], rows: [["Average written premium", "£418", "£427"], ["Claims cost per policy", "£278", "£360"]] },
    answer: 29.5,
    explain: "360 ÷ 278 = 1.295, a rise of 29.5%. Premium rose only 427 ÷ 418 = 1.022, or 2.2%. That gap is the margin squeeze; premium caught up only in 2023." };
}
/** Case 8: why rate cuts hit later years. */
export function case2Q6(rng) {
  return c1Choice(rng, { id: "case2-q6", concept: "Rate cuts earn through too", fromEpisode: 5, source: case1SrcEy26,
    prompt: "EY, July 2026: “The weaker outlook is being driven primarily by premium rate reductions since late 2024, which are now feeding through to earned premium, alongside continued claims inflation.” Why do cuts made in late 2024 weigh most on 2026?",
    explain: "Cuts, like increases, are written as policies renew and then earned over each term, so their full effect on earned premium arrives a year or two later, while claims inflation keeps running. Watch written rate now to see the earned result coming." },
  [["lag", "Cuts reach earned premium only as policies renew and earn, while claims keep rising", "Right: earning-through works both ways."],
    ["claims", "Rate cuts cause more claims", "No: the damage is lower premium per policy against rising claims cost."],
    ["acct", "It is an accounting error that will be corrected", "No: it is the normal lag between written and earned premium."]], "lag");
}
/** Case 8: forecast against outcome. */
export function case2Q7() {
  return { id: "case2-q7", concept: "Forecast variance in points", fromEpisode: 12, format: "numeric", source: case1SrcEy26, unit: "points", tolerance: 0,
    prompt: "In its December 2024 release (the source of case file 1), EY forecast a net combined ratio of 93% for 2024. In July 2026 it wrote: “Following a profitable 2024 of 98% Net Combined Ratio (NCR)”. By how many points was the 2024 outcome worse than the forecast?",
    answer: 5,
    explain: "98 − 93 = 5 points worse. Still a profit (below 100), but a forecast made in December of the same year missed by five points. Treat a forecast as a range, and track how far each one misses." };
}
/** Case file 1. */
export const forumCaseFile1 = {
  id: "case1", number: 1, title: "The headline ratios", world: "ep02", background: "#0F3B2E", kicker: "Case file 1",
  blurb: "EY, the FCA and the Central Bank of Ireland report motor results. Read them right.",
  quizHeading: "The case", quizLine: "Real pages, quoted. Pass mark: 80%.", scenes: [],
  quiz: [case1Q1, case1Q2, case1Q3, case1Q4, case1Q5, case1Q6, case1Q7],
  sheet: {
    lines: [
      { parts: [{ text: "Combined ratio", tone: "ember" }, { text: " = claims ratio + expense ratio" }], note: "93 + 20 = 113: a loss (FCA)." },
      { parts: [{ text: "Pay-out per £1", tone: "amber" }, { text: " × 100 = the ratio" }], note: "£1.13 per £1 = 113% (EY, 2023)." },
      { parts: [{ text: "Above 100", tone: "ember" }, { text: " = underwriting loss" }], note: "Other income is outside the ratio." },
      { parts: [{ text: "Net − gross", tone: "teal" }, { text: " = cost of reinsurance" }], note: "99 − 95 = 4 points (Ireland, 2024)." },
      { parts: [{ text: "Loss ratio", tone: "plum" }, { text: " uses earned premium" }], note: "Not written premium on policies sold." },
      { parts: [{ text: "Fees", tone: "lime" }, { text: " can hide an underwriting loss" }], note: "9% to 13% of premium (FCA)." },
    ],
    terms: [
      { term: "Combined ratio", definition: "claims plus expenses, as a share of earned premium." },
      { term: "Underwriting result", definition: "premium less claims and expenses, before other income." },
      { term: "Gross", definition: "before reinsurance." },
      { term: "Net", definition: "after the reinsurers' share of premium and claims." },
      { term: "Expense ratio", definition: "running costs and commission over earned premium." },
      { term: "Earned premium", definition: "the part of written premium for cover already given." },
    ],
  },
};

/** Case file 2. */
export const forumCaseFile2 = {
  id: "case2", number: 2, title: "Rate against claims inflation", world: "ep05", background: "#4A1426", kicker: "Case file 2",
  blurb: "Progressive, the FCA and EY on rates that lag claims, and rates that earn through late.",
  quizHeading: "The case", quizLine: "Real pages, quoted. Pass mark: 80%.", scenes: [],
  quiz: [case2Q1, case2Q2, case2Q3, case2Q4, case2Q5, case2Q6, case2Q7],
  sheet: {
    lines: [
      { parts: [{ text: "Loss-cost trend", tone: "ember" }, { text: " = (1 + frequency) × (1 + severity) − 1" }], note: "1.01 × 1.12 − 1 = 13.1% (Progressive, Q2 2023)." },
      { parts: [{ text: "Rate below trend", tone: "amber" }, { text: " = margin squeeze" }], note: "11% of rate against about 13% of loss cost." },
      { parts: [{ text: "Written rate", tone: "teal" }, { text: " earns through over the term" }], note: "Five points earned in Q3 from earlier rate." },
      { parts: [{ text: "Annual policies", tone: "plum" }, { text: ": fully earned after about two years" }], note: "A year to write, a year to earn." },
      { parts: [{ text: "Cuts", tone: "ember" }, { text: " earn through too" }], note: "Late-2024 cuts weigh on 2026 (EY)." },
      { parts: [{ text: "Forecast miss", tone: "lime" }, { text: " = outcome − forecast" }], note: "98 − 93 = 5 points (EY, 2024)." },
    ],
    terms: [
      { term: "Rate change", definition: "the change in price for the same risk." },
      { term: "Written rate", definition: "rate on policies sold or renewed in the period." },
      { term: "Earned rate", definition: "rate in the premium earned in the period." },
      { term: "Earning-through", definition: "written rate reaching earned premium over the policy term." },
      { term: "Margin squeeze", definition: "claims cost rising faster than rate." },
      { term: "Variance", definition: "the gap between plan or forecast and actual." },
    ],
  },
};

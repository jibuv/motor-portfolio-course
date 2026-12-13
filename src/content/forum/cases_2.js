/**
 * cases_2.js — The Forum, case files 3 and 4: inside the claims, and growth, mix, partners and
 * fraud. Every quote was read on the linked page on 2026-12-13 and is logged in
 * design/forum-sources.md. Figures are the page's own; rng only shuffles options.
 */

const case2SrcFcamfr = { label: "FCA, Motor insurance claims analysis, multi-firm review (July 2025)", url: "https://www.fca.org.uk/publication/multi-firm-reviews/motor-insurance-claims-analysis-multi-firm-review-2025.pdf" };
const case2SrcMit = { label: "Department for Transport, Motor Insurance Taskforce: Final Report and Actions (December 2025)", url: "https://assets.publishing.service.gov.uk/media/6954d41b6a4ea67a402a835c/motor-insurance-taskforce-final-report.pdf" };
const case2SrcPgr2 = { label: "Progressive, Letter to Shareholders, second quarter 2023", url: "https://s202.q4cdn.com/605347829/files/doc_financials/2023/Q2/q2-23-Progressive.pdf" };
const case2SrcPgr3 = { label: "Progressive, Letter to Shareholders, third quarter 2023", url: "https://s202.q4cdn.com/605347829/files/doc_financials/2023/q3/interactive/assets/downloads/Progressive-2023-Q3.pdf" };
const case2SrcIag = { label: "IAG, FY24 Results announcement (21 August 2024)", url: "https://announcements.asx.com.au/asxpdf/20240821/pdf/066tqvnqgt12s5.pdf" };
const case2SrcScam = { label: "FCA, Insurance and warranty scams (consumer page)", url: "https://www.fca.org.uk/consumers/insurance-warranty-scams" };

/** A choice question with shuffled options. */
function c2Choice(rng, q, options, answer) {
  return { ...q, format: "choice", options: rng.shuffle(options.map(([id, text, why]) => ({ id, text, why }))), answer };
}

// Case file 3: inside the claims.

/** Case 9: claims cost per policy from frequency and average cost. */
export function case3Q1() {
  return { id: "case3-q1", concept: "Claims cost per policy = frequency × average claim", fromEpisode: 7, format: "numeric", source: case2SrcFcamfr, unit: "£", tolerance: 1.5,
    prompt: "The FCA: “overall claims frequency dropped from 12.8% in 2019 to 11.9% in 2023 (a 7% reduction).” The average claim cost was £3,293 in 2023. What is the claims cost per policy in 2023 (£, whole pounds)?",
    picture: { kind: "table", title: "FCA sample of 12 firms", header: ["", "2019", "2023"], rows: [["Claims frequency", "12.8%", "11.9%"], ["Average claim cost", "£2,410", "£3,293"], ["Claims cost per policy", "£309", "?"]] },
    answer: 392,
    explain: "0.119 × 3,293 = £391.9, about £392. The FCA's table shows £391, computed from unrounded figures. Frequency fell 7% but the average claim rose 37%, so cost per policy rose from £309." };
}
/** Case 9: which side drove it. */
export function case3Q2(rng) {
  return c2Choice(rng, { id: "case3-q2", concept: "Frequency or severity?", fromEpisode: 7, source: case2SrcFcamfr,
    prompt: "The FCA: “the average claim cost increased by 37% over the same period (from £2,410 in 2019 to £3,293 in 2023), resulting in claims cost per policy increasing from £309 in 2019 to £391 in 2023.” What drove the rise?",
    explain: "Frequency fell (12.8% to 11.9%) while severity rose 37%: 0.93 × 1.37 = 1.27, matching £309 to £391 (+27%). The trend is all in the cost of each claim." },
  [["sev", "Severity: each claim cost more, while frequency fell", "Right: −7% frequency and +37% severity give about +27%."],
    ["freq", "Frequency: more claims per policy", "No: frequency fell from 12.8% to 11.9%."],
    ["both", "Both rose by about the same amount", "No: they moved in opposite directions."]], "sev");
}
/** Case 10: bodily injury, fewer but dearer claims. */
export function case3Q3() {
  return { id: "case3-q3", concept: "Total cost = count × average", fromEpisode: 7, format: "numeric", source: case2SrcFcamfr, unit: "%", tolerance: 0.4,
    prompt: "On bodily injury the FCA wrote: “a reduction in the number of bodily injury claims being more than offset by a larger rise in the average cost of claims.” Claims fell 41% (291,741 to 172,243) and the average cost rose 81% (£9,295 to £16,803). By how much did total bodily injury cost change (%), to one decimal?",
    answer: 6.8,
    explain: "Multiply the changes: 0.59 × 1.81 = 1.068, a rise of about 6.8% (the FCA's table rounds to 7%, £2.7bn to £2.9bn). Fewer claims, each much dearer." };
}
/** Case 10: why recent bodily injury may be understated. */
export function case3Q4(rng) {
  return c2Choice(rng, { id: "case3-q4", concept: "Long-tail claims develop late", fromEpisode: 2, source: case2SrcFcamfr,
    prompt: "The FCA warned: “Large bodily injury claims often take much longer to develop and settle, so the costs may be understated for more recent years.” What should a portfolio manager do with the 2023 bodily injury figure?",
    explain: "Recent accident years are immature: large injury claims are reported, reserved and settled over years, so today's figure will likely grow. Use reserving's estimate of the final cost and watch how the year develops." },
  [["ult", "Treat it as immature: use reserving's estimate of the final cost and watch it develop", "Right: recent years of long-tail claims usually grow."],
    ["final", "Treat it as final: the year is over", "No: the year's claims are still developing and settling."],
    ["cut", "Cut injury prices, since the 7% rise is small", "No: the rise may be understated, so a cut could be priced on incomplete costs."]], "ult");
}
/** Case 11: theft cost per policy. */
export function case3Q5() {
  return { id: "case3-q5", concept: "Change in cost per policy", fromEpisode: 7, format: "numeric", source: case2SrcFcamfr, unit: "%", tolerance: 0.5,
    prompt: "On vehicle theft the FCA wrote: “Together, this amounts to a 70% increase in claim cost per policy from £13.52 to £22.95.” Check it: what is the increase (%), to one decimal?",
    answer: 69.7,
    explain: "22.95 ÷ 13.52 = 1.697, an increase of 69.7%, which the FCA rounds to 70%." };
}
/** Case 11: which driver was larger. */
export function case3Q6(rng) {
  return c2Choice(rng, { id: "case3-q6", concept: "Splitting a trend into frequency and severity", fromEpisode: 7, source: case2SrcFcamfr,
    prompt: "The FCA: theft “Average claims costs increased by 49% from £7,013 in 2019 to £10,420 in 2023”, and “theft claims frequency only increased by 14% (or 0.03 percentage points) from 0.19% in 2019 to 0.22%”. Which drove most of the 70%?",
    explain: "1.14 × 1.49 = 1.70: both matter, but severity (+49%, partly dearer vehicles) is the larger part. Frequency is +14% (keyless theft). Levers differ: security rules and loadings for frequency, vehicle values and recoveries for severity." },
  [["sev", "Severity, +49%, the larger part; frequency added 14%", "Right: 1.14 × 1.49 ≈ 1.70."],
    ["freq", "Frequency, because 0.03 points is a big rise", "Less: in relative terms frequency rose 14% against severity's 49%."],
    ["count", "Policy count, because more policies mean more thefts", "No: per-policy cost already divides by policies."]], "sev");
}
/** Case 12: replacement vehicles. */
export function case3Q7() {
  return { id: "case3-q7", concept: "Growth of a claims head", fromEpisode: 7, format: "numeric", source: case2SrcMit, unit: "%", tolerance: 0.2,
    prompt: "The Taskforce: “The FCA’s analysis found that the cost of replacement vehicles rose considerably over the period, increasing by almost 50% from £473 million to £699 million”. What is the exact increase (%), to one decimal?",
    answer: 47.8,
    explain: "699 ÷ 473 = 1.478, an increase of 47.8%, “almost 50%”." };
}
/** Case 12: the lever. */
export function case3Q8(rng) {
  return c2Choice(rng, { id: "case3-q8", concept: "Cycle time drives hire cost", fromEpisode: 7, source: case2SrcMit,
    prompt: "The report adds that “lead times before work begins have doubled and repair times have increased by 36%, which mean that cars have to be hired for longer to meet consumers’ needs.” Which lever best attacks this cost?",
    explain: "Hire cost is days × daily rate. The days grew because cars waited longer to be repaired, so the biggest lever is cycle time: repair network capacity, parts and the time before work starts. The daily rate matters too, but it is not where most of the growth came from." },
  [["cycle", "Cut cycle time: work with the repair network on lead times and repair days", "Right: the hire days grew because repairs took longer."],
    ["refuse", "Stop offering replacement cars", "No: the cover promises them; removing it changes the product and the customer outcome."],
    ["price", "Raise prices and leave claims alone", "Only part: price covers cost but leaves the cause untouched."]], "cycle");
}
/** Case 12: two figures for one quarter. */
export function case3Q9(rng) {
  return c2Choice(rng, { id: "case3-q9", concept: "Reconcile before you report", fromEpisode: 3, source: case2SrcMit,
    prompt: "One report gives: “The average annual premium paid by motorists fell by £56 between Q3 of 2024 and Q3 of 2025, from £607 to £551.” Later: “The average premium for Q3 2025 was £551, compared to £612 in the same quarter in 2024.” You need the Q3 2024 figure for a paper. What do you do?",
    explain: "The same quarter appears as £607 and £612 (a fall of £56 or £61). Before using either, go to the underlying source (here the ABI tracker), check which basis and release each figure comes from, and cite that one. Do not average or pick the convenient one." },
  [["check", "Check the underlying source and basis, then use and cite one figure", "Right: reconcile first; two numbers for one fact is a warning."],
    ["avg", "Average them: £609.50", "No: an average of two possibly different bases is neither figure."],
    ["any", "Use either: £5 does not matter", "No: the gap changes the fall from £56 to £61, and a reader will spot it."]], "check");
}

// Case file 4: growth, mix, partners and fraud.

/** Case 13: average premium from premium and policy growth. */
export function case4Q1() {
  return { id: "case4-q1", concept: "Premium growth = policy growth × average premium growth", fromEpisode: 4, format: "numeric", source: case2SrcPgr2, unit: "%", tolerance: 0.2,
    prompt: "Progressive, Q2 2023: “For the second quarter, Personal Lines NPW were up 22% over the same period last year, with PIF growth up 13%.” Roughly how much did premium per policy rise (%), to one decimal?",
    answer: 8,
    explain: "1.22 ÷ 1.13 = 1.080, about 8.0% more premium per policy. Rough, since written premium and policies in force are timed differently, but it splits growth into volume (13%) and price and mix (8%)." };
}
/** Case 13: growing while short of target. */
export function case4Q2(rng) {
  return c2Choice(rng, { id: "case4-q2", concept: "Growth against the profit target", fromEpisode: 1, source: case2SrcPgr2,
    prompt: "In the same letter: “Our second quarter Personal Lines CR was 99.5, bringing our YTD CR to a 99.1, which did not meet our stated enterprise goal of a calendar year 96 CR.” Volume was growing fast. What is the sound response?",
    explain: "Growth at 99.1 against a 96 target adds business that does not earn the target margin. Progressive slowed new business and took rate: “we pulled back our media spend in the second quarter, which had about a 2 point favorable impact on our Personal Lines CR for the second quarter.”" },
  [["slow", "Slow growth and take rate until the book is back at its target", "Right: profit first; Progressive cut media spend and raised rates."],
    ["more", "Grow faster to spread fixed costs", "No: more volume at 99 adds little profit and more risk."],
    ["wait", "Wait for the year end", "No: the gap was known mid-year, and rate takes months to earn through."]], "slow");
}
/** Case 14: the funnel when new business is slowed. */
export function case4Q3(rng) {
  const items = [["fewer", "Fewer new customers came in", true], ["stay", "Existing customers stayed longer", true], ["rate", "Premium rose faster than policy count, helped by rate", true],
    ["conv", "Every channel converted better", false], ["accident", "The fall in applications was an accident", false]];
  return { id: "case4-q3", concept: "Reading the funnel", fromEpisode: 4, format: "multiSelect", source: case2SrcPgr3,
    prompt: "Progressive, Q3 2023: “We grew premiums despite an intended slowdown in new business applications, which dropped 15% for the quarter”, and “our estimated policy life expectancy (PLE) for our personal auto products increased about 8% in the quarter.” Policies in force grew 11%. Which statements fit? Select all that apply.",
    options: rng.shuffle(items.map(([id, text, yes]) => ({ id, text, why: yes ? "Fits the letter." : id === "conv" ? "Not shown: applications fell, and the letter says both Agency and Direct new applications were down." : "No: the letter calls the slowdown “intended”." }))),
    answer: items.filter((i) => i[2]).map((i) => i[0]),
    explain: "Applications fell 15% on purpose; retention rose (life expectancy up about 8%), so the book still grew 11% in policies, and rate lifted premium (written premium up 23%) faster than policy count." };
}
/** Case 14: mix hides the trend. */
export function case4Q4(rng) {
  return c2Choice(rng, { id: "case4-q4", concept: "A mix shift can hide a trend", fromEpisode: 6, source: case2SrcPgr3,
    prompt: "On commercial auto: “However, we experienced a more moderate increase in total commercial auto severity due to a shift in our mix of business.” What must you check before calling the claims trend easier?",
    explain: "A total can improve because the book moved towards segments with cheaper claims, while each segment's own trend is unchanged. Compare severity within each segment, like for like, before concluding." },
  [["seg", "Severity within each segment, like for like", "Right: separate the mix effect from the trend."],
    ["total", "Nothing: the total is what matters", "No: the total moved partly because the mix moved."],
    ["freq", "Only frequency", "No: the question is whether severity improved within segments."]], "seg");
}
/** Case 15: a bank partner channel after big increases. */
export function case4Q5(rng) {
  return c2Choice(rng, { id: "case4-q5", concept: "Watching a partner channel", fromEpisode: 10, source: case2SrcIag,
    prompt: "IAG New Zealand's bank partner channel: “Key personal lines portfolios in this channel saw over 20% average premium increases, with stable renewal rates for home contents but modest declines in home and motor renewals.” What belongs on the partner scorecard next?",
    explain: "After large increases, watch motor renewal rates against plan and the partner's expectations, the profit the increases bought, and customer outcomes (complaints, value). A partner can push back, or move its book, if its customers leave." },
  [["card", "Motor renewal rates against plan, the margin gained, complaints, and the partner's view", "Right: volume, profit, customers and the relationship."],
    ["none", "Nothing: renewals were only modestly down", "No: modest declines after over 20% increases need watching."],
    ["cut", "Reverse the increases at once", "Too quick: check whether the margin gained outweighs the lost renewals first."]], "card");
}
/** Case 15: reported against underlying. */
export function case4Q6(rng) {
  return c2Choice(rng, { id: "case4-q6", concept: "Reserve releases flatter a calendar year", fromEpisode: 2, source: case2SrcIag,
    prompt: "IAG's intermediated business: “The reported insurance margin was 11.2% (FY23: 7.7%) which included prior year net reserve releases.” Its underlying margin was 9.6%. Which better shows this year's underwriting?",
    explain: "Reserve releases are money set aside for past years' claims and no longer needed: they lift this year's reported result but say nothing about this year's business. The underlying 9.6% is the better guide." },
  [["under", "The underlying 9.6%", "Right: it leaves out the help from past years' reserves."],
    ["rep", "The reported 11.2%, because it is higher", "No: part of it comes from releasing reserves for earlier years."],
    ["same", "They mean the same", "No: they differ by what is included, including the releases."]], "under");
}
/** Case 16: ghost broking in your own book. */
export function case4Q7(rng) {
  const items = [["shared", "Many new policies sharing one email, phone or payment card", true], ["young", "A burst of young-driver sales through one route, many cancelled soon after", true],
    ["docs", "Customers calling with documents that do not match your records", true], ["tenure", "Long-standing customers renewing as usual", false], ["rival", "A rival cutting prices", false]];
  return { id: "case4-q7", concept: "Spotting ghost broking", fromEpisode: 9, format: "multiSelect", source: case2SrcScam,
    prompt: "The FCA: “Ghost brokers are criminals posing as legitimate insurance brokers. They sell fake or invalid insurance policies, often for cars, at seemingly cheap prices.” “These fraudsters often use social media to target young drivers”. Which signs in your own new business would you investigate? Select all that apply.",
    options: rng.shuffle(items.map(([id, text, yes]) => ({ id, text, why: yes ? "Worth investigating: it fits how ghost brokers buy and resell cover." : "Not a sign of ghost broking." }))),
    answer: items.filter((i) => i[2]).map((i) => i[0]),
    explain: "Ghost brokers often buy real policies with false details and resell them, so look for clusters of shared contact or payment details, bursts of young-driver sales with early cancellations, and mismatched documents. Renewals and rivals' prices are not signs." };
}
/** Case file 3. */
export const forumCaseFile3 = {
  id: "case3", number: 3, title: "Inside the claims", world: "ep07", background: "#33241A", kicker: "Case file 3",
  blurb: "The FCA and the Motor Insurance Taskforce take UK claims costs apart.",
  quizHeading: "The case", quizLine: "Real pages, quoted. Pass mark: 80%.", scenes: [],
  quiz: [case3Q1, case3Q2, case3Q3, case3Q4, case3Q5, case3Q6, case3Q7, case3Q8, case3Q9],
  sheet: {
    lines: [
      { parts: [{ text: "Cost per policy", tone: "ember" }, { text: " = frequency × average claim" }], note: "0.119 × £3,293 ≈ £392 (FCA, 2023)." },
      { parts: [{ text: "Changes multiply", tone: "amber" }, { text: ": (1 + a) × (1 + b) − 1" }], note: "Injury: 0.59 × 1.81 − 1 ≈ +6.8%." },
      { parts: [{ text: "Recent injury years", tone: "plum" }, { text: " are immature" }], note: "Use the estimate of the final cost." },
      { parts: [{ text: "Theft", tone: "ember" }, { text: ": severity +49%, frequency +14%" }], note: "1.14 × 1.49 ≈ +70% per policy." },
      { parts: [{ text: "Hire cost", tone: "teal" }, { text: " = days × daily rate" }], note: "Longer repairs mean more days." },
      { parts: [{ text: "Two figures, one fact", tone: "lime" }, { text: ": reconcile first" }], note: "£607 or £612? Check the source." },
    ],
    terms: [
      { term: "Severity", definition: "the average cost of a claim." },
      { term: "Frequency", definition: "claims per policy or per vehicle-year." },
      { term: "Cycle time", definition: "days from a claim to the car's return." },
      { term: "Replacement vehicle", definition: "a car provided while the customer's own is repaired." },
      { term: "Third-party bodily injury", definition: "injury to others, the slowest and largest claims." },
      { term: "Reconciliation", definition: "checking that figures for the same thing agree." },
    ],
  },
};

/** Case file 4. */
export const forumCaseFile4 = {
  id: "case4", number: 4, title: "Growth, mix, partners and fraud", world: "ep08", background: "#1C3557", kicker: "Case file 4",
  blurb: "Progressive, IAG and the FCA: growth that costs margin, mix that flatters, partners and ghost brokers.",
  quizHeading: "The case", quizLine: "Real pages, quoted. Pass mark: 80%.", scenes: [],
  quiz: [case4Q1, case4Q2, case4Q3, case4Q4, case4Q5, case4Q6, case4Q7],
  sheet: {
    lines: [
      { parts: [{ text: "Premium growth", tone: "amber" }, { text: " = policies × premium per policy" }], note: "1.22 ÷ 1.13 ≈ +8% per policy." },
      { parts: [{ text: "Growth below target", tone: "ember" }, { text: " = slow it, take rate" }], note: "99.1 against a 96 goal." },
      { parts: [{ text: "Fewer sales", tone: "teal" }, { text: " + longer retention can still grow the book" }], note: "Applications −15%, policies +11%." },
      { parts: [{ text: "Mix", tone: "plum" }, { text: " can make a total look better" }], note: "Check segments like for like." },
      { parts: [{ text: "Reported − underlying", tone: "lime" }, { text: " = help from the past" }], note: "11.2% against 9.6% (IAG)." },
      { parts: [{ text: "Ghost broking", tone: "ember" }, { text: ": shared details, young drivers, early cancels" }], note: "Cheap cover sold on social media." },
    ],
    terms: [
      { term: "Policies in force", definition: "policies on the book at a date." },
      { term: "Retention rate", definition: "share of renewals that stay." },
      { term: "Mix", definition: "the shares of the book in each segment." },
      { term: "Partner scorecard", definition: "a partner's volume, profit, customer and conduct measures." },
      { term: "Prior-year development", definition: "changes to earlier years' claims estimates." },
      { term: "Ghost broking", definition: "selling fake or invalid cover posing as a broker." },
    ],
  },
};

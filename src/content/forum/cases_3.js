/**
 * cases_3.js — The Forum, case file 5: fairness rules and judging a remedy (Test-Achats, the
 * FCA's pricing rules, its evaluation of them, and the Consumer Duty). Every quote was read on
 * the linked page on 2026-12-13 and is logged in design/forum-sources.md. Figures are the
 * page's own; rng only shuffles options.
 */

const case3SrcCuria = { label: "Court of Justice of the EU, Press release No 12/11, Test-Achats (1 March 2011)", url: "https://curia.europa.eu/jcms/upload/docs/application/pdf/2011-03/cp110012en.pdf" };
const case3SrcGipp = { label: "FCA press release, loyalty penalty measures in home and motor insurance (28 May 2021)", url: "https://www.fca.org.uk/news/press-releases/fca-confirms-measures-protect-customers-loyalty-penalty-home-motor-insurance-markets" };
const case3SrcEp252 = { label: "FCA, EP25/2: An evaluation of our GIPP remedies (July 2025)", url: "https://www.fca.org.uk/publication/corporate/ep25-2.pdf" };
const case3SrcDuty = { label: "FCA press release, impending Consumer Duty deadline (10 May 2023)", url: "https://www.fca.org.uk/news/press-releases/fca-warns-impending-consumer-duty-deadline" };

/** A choice question with shuffled options. */
function c3Choice(rng, q, options, answer) {
  return { ...q, format: "choice", options: rng.shuffle(options.map(([id, text, why]) => ({ id, text, why }))), answer };
}
/** Case 17: what Test-Achats forbids. */
export function case5Q1(rng) {
  return c3Choice(rng, { id: "case5-q1", concept: "Gender and insurance pricing in the EU", fromEpisode: 15, source: case3SrcCuria,
    prompt: "The EU Court of Justice: “Taking the gender of the insured individual into account as a risk factor in insurance contracts constitutes discrimination”, and the exemption “is invalid with effect from 21 December 2012.” What changed for an EU motor book?",
    explain: "From 21 December 2012, sex could no longer be used to make one person's premium differ from another's. Premiums still differ by the other risk factors; the rule is unisex premiums and benefits, not one price for all." },
  [["unisex", "From 21 December 2012, premiums may not differ because of the customer's sex", "Right: the ruling ends sex as a pricing factor."],
    ["same", "Every customer must pay the same premium", "No: other risk factors still set the price; only sex is ruled out."],
    ["date", "Gender pricing ended on the day of the judgment, 1 March 2011", "No: the Court set the end date as 21 December 2012."]], "unisex");
}
/** Case 17: what to watch after a factor is removed. */
export function case5Q2(rng) {
  return c3Choice(rng, { id: "case5-q2", concept: "Removing a factor moves the mix", fromEpisode: 6, source: case3SrcCuria,
    prompt: "After 21 December 2012 an insurer may no longer price by sex, so prices move towards an average for groups that differed. Under “the rule of unisex premiums and benefits”, what should the portfolio manager watch most closely?",
    explain: "Moving to a shared price makes the cheaper-risk group dearer and the dearer-risk group cheaper. Customers respond, so the book's mix can drift towards the group whose price fell. Watch the mix, conversion and loss ratio by group, and price on lawful factors." },
  [["mix", "Shifts in the mix of new business and loss ratio, as customers respond to the new prices", "Right: a price move towards the average invites mix shift."],
    ["none", "Nothing: the average price is unchanged", "No: the average can hold while the mix moves underneath it."],
    ["proxy", "Rebuild sex into prices through other factors chosen for that purpose", "No: deliberately recreating a banned factor defeats the rule."]], "mix");
}
/** Case 18: what the ban does to the new-business model. */
export function case5Q3(rng) {
  return c3Choice(rng, { id: "case5-q3", concept: "Renewal margin can no longer fund cheap new business", fromEpisode: 13, source: case3SrcGipp,
    prompt: "The FCA, on its rules for home and motor: “Many firms offer below-cost prices to attract new customers.” Under the new rules: “It is likely that firms will no longer offer unsustainably low-priced deals to some customers.” Why?",
    explain: "Below-cost new business was paid for by raising prices on renewals year after year. Once a renewal price may not exceed the new-customer price, the later margin cannot be taken, so each customer's lifetime value must come from a price that covers the risk from the first year." },
  [["ltv", "Losses on new customers can no longer be recouped by walking up their renewal prices", "Right: the rule removes the later margin the cheap deal relied on."],
    ["ban", "The rules set a minimum price for new customers", "No: they cap renewal prices at the new-customer price; they set no minimum."],
    ["claims", "New customers have fewer claims under the rules", "No: the rules change prices, not claims."]], "ltv");
}
/** Case 18: the new price gap. */
export function case5Q4() {
  return { id: "case5-q4", concept: "Price gap between new and renewing customers", fromEpisode: 15, format: "numeric", source: case3SrcEp252, unit: "£", tolerance: 0.01,
    prompt: "The FCA's evaluation of its rules (in force from 1 January 2022): “Insurers were required to offer renewing customers a price no higher than what they would pay as a new customer.” And: “Before our reforms, new customers were paying an average of £20.76 more than existing customers.” Then new customers' price “rose by £111.14”, existing customers' “by only £22.71”. What is the new gap (£)?",
    picture: { kind: "table", title: "FCA, motor, average price", header: ["", "Before", "After"], rows: [["New customer", "£458.24", "£569.38"], ["Existing customer", "£437.48", "£460.19"]] },
    answer: 109.19,
    explain: "20.76 + 111.14 − 22.71 = £109.19 (check: £569.38 − £460.19 = £109.19). New customers now pay about £109 more than existing ones." };
}
/** Case 18: why a bigger gap counts as success. */
export function case5Q5(rng) {
  return c3Choice(rng, { id: "case5-q5", concept: "Fair pricing follows risk, not tenure", fromEpisode: 15, source: case3SrcEp252,
    prompt: "The FCA judged the wider gap a good outcome: “In the motor market, renewing customers pose significantly lower risks on average compared to new customers.” Why?",
    explain: "Before the rules, loyal customers paid about the same as new ones despite lower risk: price walking. After them, new customers pay more, matching their higher risk, and renewing customers are no longer overcharged. Fair means priced on risk, not on how likely someone is to stay." },
  [["risk", "Renewing customers are lower risk, so paying less than new customers matches risk", "Right: the old near-equal prices hid an overcharge on loyal customers."],
    ["cheap", "Lower prices for anyone are always a good outcome", "No: the test is price against risk, not price alone."],
    ["rule", "The rule required a £100 gap", "No: the rule caps renewal price at the equivalent new-customer price; it sets no gap."]], "risk");
}
/** Case 19: product quality is part of value. */
export function case5Q6(rng) {
  return c3Choice(rng, { id: "case5-q6", concept: "Fair value includes what the cover pays", fromEpisode: 15, source: case3SrcEp252,
    prompt: "The FCA: “In the motor market, we observe an increase in compulsory excess levels after the GIPP reforms came into force, meaning firms are less willing to pay out for the same premium level.” Under the Consumer Duty, why does this matter to a fair-value assessment?",
    explain: "Value is what the customer gets for the price. A higher compulsory excess at the same premium pays out less, so value falls even though the price did not rise. The FCA notes its analysis is not causal, but the assessment must still look at the product, not only the price." },
  [["value", "Value is cover for price: a higher excess at the same premium is less value", "Right: price held, cover shrank."],
    ["price", "It does not matter, because the premium did not rise", "No: fair value weighs what the product pays out, not price alone."],
    ["banned", "Raising an excess is banned", "No: it is allowed, but it must be weighed in the value assessment."]], "value");
}
/** Case 19: evidence for a motor fair-value assessment. */
export function case5Q7(rng) {
  const items = [["claims", "Claims paid as a share of premium", true], ["excess", "Excess levels and how they changed", true], ["complaints", "Complaints and declined claims", true],
    ["addons", "Add-on take-up and how often add-ons pay out", true], ["share", "The insurer's share price", false], ["ads", "The number of adverts run", false]];
  return { id: "case5-q7", concept: "Evidence of fair value", fromEpisode: 13, format: "multiSelect", source: case3SrcDuty,
    prompt: "The FCA: “The Duty will mean that consumers should receive communications they can understand, products and services that meet their needs and offer fair value, and they get the customer support they need, when they need it.” Which belong in a motor fair-value assessment? Select all that apply.",
    options: rng.shuffle(items.map(([id, text, yes]) => ({ id, text, why: yes ? "Yes: it shows what customers get for what they pay." : "No: it says nothing about value to customers." }))),
    answer: items.filter((i) => i[2]).map((i) => i[0]),
    explain: "Fair value compares price with what customers receive: claims paid, excesses, declines and complaints, and whether add-ons pay out. The FCA asks firms to collect evidence that products represent fair value; share prices and advert counts are not that evidence." };
}
/** Case 20: before-and-after is not the effect. */
export function case5Q8(rng) {
  return c3Choice(rng, { id: "case5-q8", concept: "Measure an action against a counterfactual", fromEpisode: 11, source: case3SrcEp252,
    prompt: "Existing motor customers' prices rose £22.71, yet the FCA estimated the rules lowered motor prices: “The average fall in prices for motor customers was calculated at £6.63 per policy.” Its method: “Our causal analysis estimated the impact of our reforms on prices, holding other factors that may influence prices (such as inflation) constant.” Why both?",
    explain: "A before-and-after change mixes the action with everything else that moved, here high inflation. The effect of an action is the difference from what would have happened without it, the counterfactual. Prices rose overall, yet were about £6.63 lower than they would otherwise have been." },
  [["cf", "The effect is measured against what prices would have been without the rules, not against the old prices", "Right: with inflation, a rise can still be a saving."],
    ["error", "One of the figures must be wrong", "No: they answer different questions."],
    ["avg", "The £6.63 is an average of the two groups' rises", "No: it is a modelled effect, not an average of rises."]], "cf");
}
/** Case 20: payouts that fall because claims are young. */
export function case5Q9(rng) {
  return c3Choice(rng, { id: "case5-q9", concept: "Immature data looks like improvement", fromEpisode: 3, source: case3SrcEp252,
    prompt: "The FCA's data showed motor payouts falling after 2023, and it explained: “we anticipate that several claims from March 2023 onwards will not have been settled and are associated with a value of £0.” A colleague's chart shows motor payouts falling in the latest months. What do you say?",
    explain: "Recent claims are not yet settled, so paid amounts start low and grow. A fall in the latest months is often immaturity, not improvement. Compare periods at the same age (development), or use incurred and reserving's estimates of the final cost." },
  [["young", "The latest claims are not yet settled, so compare at the same age or use estimates of the final cost", "Right: an immature period always looks cheap."],
    ["good", "Claims are improving: tell the committee", "No: the FCA itself put the fall down to unsettled claims."],
    ["drop", "Delete the £0 claims from the data", "No: they are real claims still open, not errors."]], "young");
}
/** Case file 5. */
export const forumCaseFile5 = {
  id: "case5", number: 5, title: "Fair prices and judging a remedy", world: "ep15", background: "#3D1A1A", kicker: "Case file 5",
  blurb: "Test-Achats, the FCA's pricing rules, its own evaluation of them, and the Consumer Duty.",
  quizHeading: "The case", quizLine: "Real pages, quoted. Pass mark: 80%.", scenes: [],
  quiz: [case5Q1, case5Q2, case5Q3, case5Q4, case5Q5, case5Q6, case5Q7, case5Q8, case5Q9],
  sheet: {
    lines: [
      { parts: [{ text: "EU, 21 December 2012", tone: "plum" }, { text: ": no pricing by sex" }], note: "Test-Achats, Court of Justice." },
      { parts: [{ text: "UK, 1 January 2022", tone: "plum" }, { text: ": renewal price ≤ new-customer price" }], note: "FCA pricing rules for home and motor." },
      { parts: [{ text: "New gap", tone: "amber" }, { text: " = 20.76 + 111.14 − 22.71" }], note: "£109.19: price now follows risk." },
      { parts: [{ text: "Fair value", tone: "teal" }, { text: " = what the cover gives for the price" }], note: "A higher excess is less value." },
      { parts: [{ text: "Effect", tone: "lime" }, { text: " = outcome − counterfactual" }], note: "Prices rose, yet £6.63 lower than without the rules." },
      { parts: [{ text: "Young data", tone: "ember" }, { text: " looks cheap" }], note: "Unsettled claims show as £0." },
    ],
    terms: [
      { term: "Fair pricing", definition: "prices that follow risk and cost, not loyalty or inertia." },
      { term: "Price walking", definition: "raising renewal prices year after year for the same risk." },
      { term: "Fair-value assessment", definition: "a firm's check that price matches what customers receive." },
      { term: "Counterfactual", definition: "what would have happened without the action." },
      { term: "Excess", definition: "the part of a claim the customer pays." },
      { term: "Conduct risk", definition: "the risk of poor outcomes for customers." },
    ],
  },
};

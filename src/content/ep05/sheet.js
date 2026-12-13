/**
 * sheet.js — Episode 5 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed } from "../../domain/format.js";

const ep05SheetW = bibleFigures.ep05.walk;
const ep05SheetE = bibleFigures.ep05.earned;
const ep05SheetRa = bibleFigures.scenarios.rate_adequacy;
const ep05SheetSq = bibleFigures.ep05.squeeze;
const ep05SheetC = bibleFigures.ep05.check;
const ep05SheetF = formatFixed;

/** The cheat-sheet lines. */
export const ep05CheatLines = [
  { parts: [{ text: "Price walk", tone: "amber" }, { text: " = rate × mix × risk change" }], note: `${ep05SheetF(ep05SheetW.before, 2)} × ${ep05SheetF(ep05SheetW.mix_factor, 5)} × ${ep05SheetF(ep05SheetW.risk_factor, 2)} × ${ep05SheetF(ep05SheetW.rate_factor, 2)} = ${ep05SheetF(ep05SheetW.after, 2)}: +${ep05SheetF(ep05SheetW.combined_pct, 2)}%.` },
  { parts: [{ text: "Multiply", tone: "ember" }, { text: " the steps, never add them" }], note: `${ep05SheetF(ep05SheetW.mix_factor, 5)} × ${ep05SheetF(ep05SheetW.rate_factor, 2)} = ${ep05SheetF(ep05SheetW.combined_factor, 5)}, not ${ep05SheetF(ep05SheetW.rate_pct, 0)}% + ${ep05SheetF(ep05SheetW.mix_pct, 2)}% = ${ep05SheetF(ep05SheetW.added_wrongly_pct, 2)}%.` },
  { parts: [{ text: "Earned rate", tone: "teal" }, { text: " lags written rate" }], note: `${ep05SheetF(ep05SheetE.written_pct, 0)}% written evenly from 1 January: ${ep05SheetF(ep05SheetE.year1_pct, 0)}% earned in year 1, ${ep05SheetF(ep05SheetE.year2_pct, 0)}% in year 2.` },
  { parts: [{ text: "Next loss ratio", tone: "ember" }, { text: " = loss ratio × (1 + inflation) ÷ (1 + earned rate)" }], note: `${ep05SheetF(ep05SheetRa.lr0_pct, 1)}% × ${ep05SheetF(ep05SheetRa.inflation_factor, 2)} ÷ ${ep05SheetF(ep05SheetRa.earned_factor_y1, 2)} = ${ep05SheetF(ep05SheetRa.lr1_pct, 1)}%; ${ep05SheetF(ep05SheetRa.lr2_pct, 1)}% in year 2 without more rate.` },
  { parts: [{ text: "Adequacy gap", tone: "lime" }, { text: " = (1 + inflation) ÷ (1 + rate) − 1" }], note: `${ep05SheetF(ep05SheetRa.inflation_factor, 2)} ÷ ${ep05SheetF(ep05SheetW.rate_factor, 2)} = ${ep05SheetF(ep05SheetSq.gap_factor, 4)}: ${ep05SheetF(ep05SheetSq.gap_pct, 2)}% a year.` },
  { parts: [{ text: "Check", tone: "plum" }, { text: " intended against achieved rate every week" }], note: `${ep05SheetF(ep05SheetC.achieved_pct, 2)}% achieved against ${ep05SheetF(ep05SheetC.intended_pct, 2)}% found a segment never switched on.` },
];

/** The six terms shown on the sheet. */
export const ep05SheetTerms = [
  { term: "Rate change", definition: "the like-for-like change in price: same customer, car and cover, new rates against old." },
  { term: "Premium change", definition: "what average premium did: rate, mix, risk change and exposure together." },
  { term: "Price walk", definition: "average premium change taken apart into factors that multiply to the total." },
  { term: "Earned rate", definition: "the rate change carried by premium earned in a period; it lags the written rate." },
  { term: "Rate adequacy", definition: "whether earned rate keeps pace with claims inflation, so the loss ratio holds." },
  { term: "Margin squeeze", definition: "the margin shrinking because claims rise faster than premium." },
];

/** Every term Episode 5 introduces, for the glossary. */
export const ep05Glossary = [
  ...ep05SheetTerms,
  { term: "Like-for-like", definition: "comparing the same policy priced two ways, so only the rates differ." },
  { term: "Risk change", definition: "movement in average premium from changes inside the policies: cars, cover, excess." },
  { term: "Written rate", definition: "the rate change carried by policies written in a period; it moves the day new rates go live." },
  { term: "Earning-through", definition: "the time a written rate change takes to reach earned premium: two years for annual policies written evenly." },
  { term: "Renewal price change", definition: "what one customer's price did at renewal: the rate change combined with their own risk change." },
];

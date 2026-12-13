/**
 * sheet.js — Episode 9 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep09SheetR = bibleFigures.ep09.rule;
const ep09SheetT = bibleFigures.ep09.tools;
const ep09SheetM = bibleFigures.ep09.monitoring;

/** The cheat-sheet lines. */
export const ep09CheatLines = [
  { parts: [{ text: "Loss ratio after a rule", tone: "teal" }, { text: " = (claims − declined claims) ÷ (premium − declined premium)" }], note: `Tiny Book: ${formatThousands(ep09SheetR.left_claims)} ÷ ${formatThousands(ep09SheetR.left_premium)} = ${formatFixed(ep09SheetR.left_lr_pct, 1)}% (was ${formatFixed(ep09SheetR.lr_pct, 1)}%).` },
  { parts: [{ text: "Result gained", tone: "lime" }, { text: " = what the declined business was losing" }], note: `${formatThousands(ep09SheetR.result)} → ${formatThousands(ep09SheetR.result_after)}, if costs fall with premium; only +${formatThousands(ep09SheetR.gain_fixed_costs)} if they do not.` },
  { parts: [{ text: "Break-even loading", tone: "amber" }, { text: " = loss ratio ÷ (100 − costs) − 1" }], note: `${ep09SheetT.rule_lr_pct} ÷ ${ep09SheetT.target_lr_pct} − 1 = ${formatFixed(ep09SheetT.breakeven_loading_pct, 1)}%: too much to sell, so decline.` },
  { parts: [{ text: "Decline", tone: "ember" }, { text: " where no fair price exists; " }, { text: "load", tone: "amber" }, { text: " where one does; " }, { text: "excess", tone: "teal" }, { text: " for small claims" }], note: "Never decline a whole segment when a price change would do." },
  { parts: [{ text: "Watch", tone: "plum" }, { text: " decline, referral and override rates, and leakage" }], note: `Override ${formatFixed(ep09SheetM.override_rate_pct, 0)}% of referrals: review the rule. Leakage = leaked ÷ (stopped + leaked).` },
  { parts: [{ text: "Red flags", tone: "ember" }, { text: " mean look closer, not proof" }], note: "Pass them to counter-fraud; a rule's conversion dip is the rule working." },
];

/** The six terms shown on the sheet. */
export const ep09SheetTerms = [
  { term: "Underwriting rule", definition: "a written test at quote with a set outcome: accept, refer, load or decline." },
  { term: "Loading", definition: "an extra charge for a risk feature the price does not fully reflect." },
  { term: "Override", definition: "an underwriter setting a rule's outcome aside." },
  { term: "Rule leakage", definition: "business a rule should have stopped but did not." },
  { term: "Misrepresentation", definition: "a false or incomplete answer at quote that lowers the price." },
  { term: "Ghost broking", definition: "fraudsters posing as sellers of insurance, selling forged or cancelled policies." },
];

/** Every term Episode 9 introduces, for the glossary. */
export const ep09Glossary = [
  ...ep09SheetTerms,
  { term: "Underwriting appetite", definition: "the book's written statement of which risks it wants, which it takes only on terms, and which it will not take." },
  { term: "Application fraud", definition: "deliberate deception to obtain cover, or cheaper cover: a false identity, a borrowed licence, an invented claims history." },
  { term: "Staged claim", definition: "a crash caused or invented on purpose to obtain a payout." },
];

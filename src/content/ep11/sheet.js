/**
 * sheet.js — Episode 11 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep11SheetI = bibleFigures.ep11.impact;
const ep11SheetT = bibleFigures.ep11.big_test;

/** The cheat-sheet lines. */
export const ep11CheatLines = [
  { parts: [{ text: "The cycle", tone: "teal" }, { text: ": diagnose, options, impact, decide, implement, measure" }], note: "Write the expected impact down before the change." },
  { parts: [{ text: "Sales after", tone: "amber" }, { text: " = sales × (1 + rate change) ^ elasticity" }], note: `+${ep11SheetI.rate_pct}% at −3: ${formatThousands(ep11SheetI.new_before)} × ${formatFixed(ep11SheetI.nb_factor, 3)} = ${formatThousands(ep11SheetI.new_after)} new sales.` },
  { parts: [{ text: "Rate is not premium", tone: "ember" }, { text: ": premium = policies after × new price" }], note: `${formatThousands(ep11SheetI.policies)} × ${formatThousands(ep11SheetI.premium)} = ${formatThousands(ep11SheetI.gwp)}, less than ${formatThousands(ep11SheetI.base.gwp)} before.` },
  { parts: [{ text: "Narrowest lever", tone: "plum" }, { text: " that reaches the cause; one change at a time" }], note: "Several levers at once: no way to measure any of them." },
  { parts: [{ text: "Standard error", tone: "lime" }, { text: " = √(p × (1 − p) ÷ n); gap: √(a² + b²)" }], note: `Gap ÷ error beyond about 2 is rarely luck: ${formatFixed(ep11SheetT.gap_pts, 2)} ÷ ${formatFixed(ep11SheetT.se, 2)} = ${formatFixed(ep11SheetT.ses, 1)}.` },
  { parts: [{ text: "Change control", tone: "teal" }, { text: ": request, build, test quotes, go live, roll-back ready" }], note: "Switch back first, investigate second." },
];

/** The six terms shown on the sheet. */
export const ep11SheetTerms = [
  { term: "Impact assessment", definition: "a written estimate of what a change does to premium, volume, loss ratio and result, made before it." },
  { term: "Second-order effect", definition: "a knock-on effect: who leaves, how rivals react, how the book's mix shifts." },
  { term: "Rating engine", definition: "the system that turns a customer's details into a price." },
  { term: "Control group", definition: "customers chosen at random who keep today's price, to compare against." },
  { term: "Price test", definition: "a randomised comparison of two prices (an A/B test), within the rules." },
  { term: "Roll-back", definition: "switching straight back to the previous version when a change misbehaves." },
];

/** Every term Episode 11 introduces, for the glossary. */
export const ep11Glossary = [
  ...ep11SheetTerms,
  { term: "Action plan", definition: "a written list of actions, each with what changes, an owner, a date, the expected impact and how it will be measured." },
  { term: "Change control", definition: "the routine for changing prices or rules safely: written request, build, test quotes, approval, go-live date and a roll-back plan." },
  { term: "A/B test", definition: "another name for a randomised test: group A keeps the current version, group B gets the change, and the results are compared." },
];

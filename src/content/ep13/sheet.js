/**
 * sheet.js — Episode 13 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep13SheetCv = bibleFigures.ep13.customer_value;
const ep13SheetA = ep13SheetCv.cases[0];
const ep13SheetB = ep13SheetCv.cases[1];
const ep13SheetCh = bibleFigures.ep13.channels;

/** The cheat-sheet lines. */
export const ep13CheatLines = [
  { parts: [{ text: "Margin", tone: "lime" }, { text: " = premium − claims − running costs" }], note: `${ep13SheetCv.premium} − ${formatThousands(bibleFigures.ep13.claims)} − ${bibleFigures.ep13.costs} = ${ep13SheetCv.margin} a year.` },
  { parts: [{ text: "Expected years", tone: "teal" }, { text: " = 1 ÷ (1 − retention)" }], note: `${ep13SheetA.retention_pct}% gives ${formatFixed(ep13SheetA.expected_years, 2)} years; ${ep13SheetB.retention_pct}% gives ${formatFixed(ep13SheetB.expected_years, 2)}.` },
  { parts: [{ text: "Customer lifetime value", tone: "lime" }, { text: " = margin ÷ (1 − retention) − cost to win" }], note: `${ep13SheetCv.margin} ÷ 0.20 − ${ep13SheetCv.acquisition_cost} = ${ep13SheetA.value}; at ${ep13SheetB.retention_pct}% it is ${ep13SheetB.value} (+${ep13SheetCv.value_uplift_pct}%).` },
  { parts: [{ text: "Cohort", tone: "amber" }, { text: ": follow one year's joiners by tenure" }], note: `${formatThousands(bibleFigures.ep13.cohort.n)} join; ${bibleFigures.ep13.cohort.rows[5].customers} are left after six years at ${ep13SheetA.retention_pct}%.` },
  { parts: [{ text: "Compare channels", tone: "plum" }, { text: " on value, not the cost of the sale" }], note: `Direct ${ep13SheetCh.rows[0].value}; comparison sites ${ep13SheetCh.rows[1].value}.` },
  { parts: [{ text: "Fair value", tone: "ember" }, { text: ": no poor-value add-ons, no price rise you cannot make" }], note: "UK, 2022: a renewal price may not exceed the equivalent new-business price." },
];

/** The six terms shown on the sheet. */
export const ep13SheetTerms = [
  { term: "Customer lifetime value", definition: "the margin a customer is expected to bring over all their years, less the cost of winning them." },
  { term: "Cohort", definition: "all the customers who joined in the same period, followed together over time." },
  { term: "Tenure", definition: "how long a customer has been with you." },
  { term: "Add-on", definition: "extra cover sold with the policy, such as breakdown or legal expenses." },
  { term: "Fair value", definition: "whether customers get reasonable value for the price they pay." },
  { term: "Renewal discount", definition: "a price cut offered at renewal to keep a customer." },
];

/** Every term Episode 13 introduces, for the glossary. */
export const ep13Glossary = [
  ...ep13SheetTerms,
  { term: "Ancillary income", definition: "money earned on top of the motor premium, for example from add-ons and fees." },
];

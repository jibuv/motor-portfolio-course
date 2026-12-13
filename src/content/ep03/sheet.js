/**
 * sheet.js — Episode 3 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep03SheetC = bibleFigures.ep03.chart;
const ep03SheetD = bibleFigures.ep03.dashboard;
const ep03F2 = (v) => formatFixed(v, 2);

/** The cheat-sheet lines. */
export const ep03CheatLines = [
  { parts: [{ text: "Standard deviation", tone: "teal" }, { text: " of a claim count = √expected" }], note: `Young drivers: √${ep03F2(ep03SheetC.expected)} = ${ep03F2(ep03SheetC.sd)} claims a month.` },
  { parts: [{ text: "Distance", tone: "amber" }, { text: " = (actual − expected) ÷ sd" }], note: `(${ep03SheetC.high_month} − ${ep03F2(ep03SheetC.expected)}) ÷ ${ep03F2(ep03SheetC.sd)} = ${ep03F2(ep03SheetC.high_month_sds)} sd: a warning, not proof.` },
  { parts: [{ text: "Control limits", tone: "plum" }, { text: " = expected ± 2 sd and ± 3 sd" }], note: `${ep03F2(ep03SheetC.lower_2sd)} to ${ep03F2(ep03SheetC.upper_2sd)}; ${ep03F2(ep03SheetC.lower_3sd)} to ${ep03F2(ep03SheetC.upper_3sd)}. Act beyond 3 sd or on repeats beyond 2.` },
  { parts: [{ text: "RAG", tone: "lime" }, { text: " = green inside tolerance, amber outside, red beyond a wider limit" }], note: `Premium ${formatFixed(ep03SheetD.mi_change_pct, 1)}% against ±${ep03SheetD.tolerance_pct}% and ±${ep03SheetD.red_pct}%: amber.` },
  { parts: [{ text: "Leading", tone: "teal" }, { text: " warns early; " }, { text: "lagging", tone: "plum" }, { text: " confirms later" }], note: "New policies by segment lead; loss ratios lag." },
  { parts: [{ text: "Reconcile first", tone: "ember" }, { text: ": data, then noise, then cause" }], note: `MI ${formatThousands(ep03SheetD.mi_premium)} vs finance ${formatThousands(ep03SheetD.finance_premium)}: late data, not customers.` },
];

/** The six terms shown on the sheet. */
export const ep03SheetTerms = [
  { term: "MI pack", definition: "the agreed monthly tables and charts of management information." },
  { term: "Dashboard", definition: "the few key numbers on one screen, each against what was expected." },
  { term: "Tolerance", definition: "the band inside which a number is left alone." },
  { term: "RAG status", definition: "red, amber or green: how far a number sits outside tolerance." },
  { term: "Control chart", definition: "a series against its expected value with ±2 and ±3 sd limits." },
  { term: "Reconciliation", definition: "checking the MI agrees with another source, such as finance." },
];

/** Every term Episode 3 introduces, for the glossary. */
export const ep03Glossary = [
  ...ep03SheetTerms,
  { term: "Cut", definition: "one way of slicing the book's numbers: by segment, channel, cover, region, new or renewal business, or accident period." },
  { term: "Leading indicator", definition: "a number that moves early, before results change, such as new policies by segment or prices against rivals." },
  { term: "Lagging indicator", definition: "a number that confirms later what happened, such as a loss ratio, which settles only as claims arrive and are paid." },
  { term: "Trigger", definition: "a threshold agreed in advance; crossing it obliges a named person to investigate and report." },
  { term: "Control limit", definition: "a line on a control chart, usually expected ± 2 or ± 3 standard deviations, separating noise from a likely signal." },
];

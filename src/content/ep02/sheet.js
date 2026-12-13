/**
 * sheet.js — Episode 2 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep02SheetP = bibleFigures.ep02.pnl;
const ep02SheetWe = bibleFigures.ep02.written_earned;
const ep02SheetC = bibleFigures.ep02.claims_split;
const ep02SheetY = bibleFigures.ep02.years;
const ep02SheetG = bibleFigures.ep02.gross_net;
const ep02P1 = (v) => `${formatFixed(v, 1)}%`;

/** The cheat-sheet lines. */
export const ep02CheatLines = [
  { parts: [{ text: "Earned premium", tone: "amber" }, { text: " = the premium for cover already given" }], note: `Written evenly, half is earned in the year: ${formatThousands(ep02SheetWe.earned_in_year)} of ${formatThousands(ep02SheetWe.gwp)}.` },
  { parts: [{ text: "Claims incurred", tone: "ember" }, { text: " = paid + case reserves + IBNR" }], note: `${formatThousands(ep02SheetC.paid)} + ${formatThousands(ep02SheetC.case_reserves)} + ${formatThousands(ep02SheetC.ibnr)} = ${formatThousands(ep02SheetC.total)}.` },
  { parts: [{ text: "Combined ratio", tone: "teal" }, { text: " = loss + commission + expense ratios" }], note: `${ep02P1(ep02SheetP.loss_ratio_pct)} + ${ep02P1(ep02SheetP.commission_ratio_pct)} + ${ep02P1(ep02SheetP.expense_ratio_pct)} = ${ep02P1(ep02SheetP.combined_ratio_pct)}, all on earned premium.` },
  { parts: [{ text: "Underwriting result", tone: "lime" }, { text: " = premium − claims − commission − expenses" }], note: `${formatThousands(ep02SheetP.premium)} − ${formatThousands(ep02SheetP.claims)} − ${formatThousands(ep02SheetP.commission)} − ${formatThousands(ep02SheetP.other_expenses)} = ${formatThousands(ep02SheetP.result)}.` },
  { parts: [{ text: "Calendar year", tone: "plum" }, { text: " = this accident year + prior-year development" }], note: `${ep02P1(ep02SheetY.calendar_lr_pct)} looks better than ${ep02P1(ep02SheetY.last_lr_pct)}, but the accident year rose to ${ep02P1(ep02SheetY.this_ay_lr_pct)}.` },
  { parts: [{ text: "Net", tone: "amber" }, { text: " = gross, less what reinsurance takes and pays" }], note: `Gross result ${formatThousands(ep02SheetG.gross_result)}; net ${formatThousands(ep02SheetG.net_result)}. Never mix bases in one table.` },
];

/** The six terms shown on the sheet. */
export const ep02SheetTerms = [
  { term: "Earned premium", definition: "the part of premium that pays for cover already given." },
  { term: "Commission", definition: "what the book pays the firms that sell its policies." },
  { term: "Combined ratio", definition: "claims, commission and other expenses as a share of earned premium." },
  { term: "Accident-year view", definition: "claims placed in the year the accident happened." },
  { term: "Calendar-year view", definition: "everything booked in the year's accounts, old years' changes included." },
  { term: "Mix", definition: "the shares of segments in the book; the book is their weighted average." },
];

/** Every term Episode 2 introduces, for the glossary. */
export const ep02Glossary = [
  ...ep02SheetTerms,
  { term: "Gross written premium", definition: "the full premium of every policy sold in a period, counted on the day it is sold, before reinsurance." },
  { term: "Unearned premium", definition: "the part of written premium that pays for cover still to come; it is earned as the cover is given." },
  { term: "Policies in force", definition: "the number of policies live on a given date (PIF)." },
  { term: "Vehicle-year", definition: "one car insured for one year; six months of cover is half a vehicle-year. The usual measure of exposure." },
  { term: "Attritional claims", definition: "the many everyday claims of an ordinary year, without the large and catastrophe claims." },
  { term: "Large claims", definition: "rare, very costly claims above an agreed size, often serious injuries, reported on their own." },
  { term: "Catastrophe claims", definition: "many claims from one event, such as a flood or hailstorm." },
  { term: "Expense ratio", definition: "running costs other than commission divided by earned premium (some firms include commission: say which)." },
  { term: "Commission ratio", definition: "commission divided by earned premium." },
  { term: "Underwriting result", definition: "premium less claims, commission and other expenses, in money, before investment income." },
  { term: "Prior-year development", definition: "changes this year to the estimated claims of earlier accident years: releases when they fall, strengthening when they rise." },
  { term: "Gross", definition: "before reinsurance: the book's own premium and claims." },
  { term: "Net", definition: "after reinsurance: premium less what the reinsurer is paid, claims less what the reinsurer pays." },
];

/**
 * sheet.js — Episode 12 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep12SheetP = bibleFigures.ep12.plan;
const ep12SheetB = bibleFigures.ep12.bridge;

/** The cheat-sheet lines. */
export const ep12CheatLines = [
  { parts: [{ text: "Premium", tone: "teal" }, { text: " = policy count × average premium" }], note: `${formatThousands(ep12SheetP.exposure)} vehicle-years × ${formatFixed(ep12SheetP.premium_vy, 2)} = ${formatThousands(ep12SheetP.premium)}.` },
  { parts: [{ text: "Claims", tone: "ember" }, { text: " = loss cost × exposure, with the trend" }], note: `${formatFixed(ep12SheetP.loss_cost_now, 2)} × ${formatFixed(ep12SheetP.inflation_factor, 2)} = ${formatFixed(ep12SheetP.loss_cost_vy, 2)} per vehicle-year.` },
  { parts: [{ text: "Assumptions", tone: "amber" }, { text: " from evidence; hopeful cases beside, not in" }], note: `Each point of claims inflation: about ${formatThousands(bibleFigures.ep12.sensitivity.per_point)} of result.` },
  { parts: [{ text: "Volume variance", tone: "plum" }, { text: " = premium missed × planned margin" }], note: `${formatThousands(ep12SheetB.gwp_gap)} × ${formatFixed(ep12SheetB.plan_margin_pct, 1)}% = ${formatThousands(ep12SheetB.volume_effect)}.` },
  { parts: [{ text: "Loss-ratio effect", tone: "ember" }, { text: " = − premium written × extra points" }], note: `Split into price, mix and claims variances: ${formatThousands(ep12SheetB.parts.price)}, ${formatThousands(ep12SheetB.parts.mix)}, ${formatThousands(ep12SheetB.parts.claims)}.` },
  { parts: [{ text: "Hold the plan", tone: "lime" }, { text: "; move the forecast; act on the biggest bar" }], note: "A bridge that does not sum is hiding a bar." },
];

/** The six terms shown on the sheet. */
export const ep12SheetTerms = [
  { term: "Business plan", definition: "the book's agreed target for next year: volumes, prices, claims, costs, result." },
  { term: "Assumption", definition: "a stated, reasoned guess the plan rests on, such as claims inflation." },
  { term: "Forecast", definition: "today's best view of where the year will end; it moves, the plan does not." },
  { term: "Variance", definition: "actual minus plan; explained in parts that add up exactly." },
  { term: "Sensitivity", definition: "the result's response when one assumption moves." },
  { term: "Waterfall chart", definition: "bars bridging plan to actual, one variance at a time." },
];

/** Every term Episode 12 introduces, for the glossary. */
export const ep12Glossary = [
  ...ep12SheetTerms,
  { term: "Budget", definition: "the business plan in money, line by line and month by month, used to set targets and track spending." },
  { term: "Reforecast", definition: "a fresh forecast made during the year, often each quarter, from the latest actual figures and agreed actions." },
  { term: "Volume variance", definition: "the part of a result's variance caused by writing more or less premium than planned, valued at the planned margin." },
  { term: "Price variance", definition: "the part of a variance caused by rates coming in above or below the planned rate." },
  { term: "Mix variance", definition: "the part of a variance caused by a different mix of segments from the one planned." },
  { term: "Claims variance", definition: "the part of a variance caused by claims costs running above or below plan." },
  { term: "Scenario", definition: "a different, stated story for the year (an inflation shock, a price war, a weather year) with its own assumptions and result." },
];

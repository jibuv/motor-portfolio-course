/**
 * sheet.js — Episode 14 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep14SheetRe = bibleFigures.scenarios.reinsurance;
const ep14SheetF = bibleFigures.ep14;
const ep14SheetM = (v) => formatThousands(v);
const ep14SheetLayer = `${formatFixed(ep14SheetRe.limit / 1e6, 0)}m xs ${formatFixed(ep14SheetRe.retention / 1e6, 0)}m`;

/** The cheat-sheet lines. */
export const ep14CheatLines = [
  { parts: [{ text: "Recovery", tone: "teal" }, { text: " = min(max(claim − retention, 0), limit)" }], note: `${ep14SheetM(ep14SheetRe.claim)} through ${ep14SheetLayer}: recovery ${ep14SheetM(ep14SheetRe.recovery)}, net ${ep14SheetM(ep14SheetRe.net)}.` },
  { parts: [{ text: "Above the top layer", tone: "amber" }, { text: " comes back to you" }], note: `${ep14SheetM(ep14SheetRe.above_layer)} of the ${ep14SheetM(ep14SheetRe.claim)} claim; a higher layer would catch it.` },
  { parts: [{ text: "Quota share", tone: "teal" }, { text: " shares premium, claims and profit" }], note: `${ep14SheetF.quota_share.share_pct}% ceded: net result ${ep14SheetM(ep14SheetF.quota_share.net_result)} of ${ep14SheetM(ep14SheetF.quota_share.gross_result)}.` },
  { parts: [{ text: "Net cost of cover", tone: "ember" }, { text: " = price − expected recoveries" }], note: `${ep14SheetM(ep14SheetF.xl_cost.price)} − ${ep14SheetM(ep14SheetF.xl_cost.expected_recoveries)} = ${ep14SheetM(ep14SheetF.xl_cost.net_cost)}; charge it to the segments that need it.` },
  { parts: [{ text: "Return on capital", tone: "plum" }, { text: " = result ÷ capital" }], note: `${ep14SheetM(ep14SheetF.capital.before.result)} ÷ ${ep14SheetM(ep14SheetF.capital.before.capital)} = ${formatFixed(ep14SheetF.capital.before.roc_pct, 1)}%; volatile growth lowers it.` },
  { parts: [{ text: "Test the bad year", tone: "lime" }, { text: " against the risk appetite statement" }], note: "Per-claim layers miss storms: many small claims need an event cover." },
];

/** The six terms shown on the sheet. */
export const ep14SheetTerms = [
  { term: "Excess of loss", definition: "reinsurance paying the part of a claim (or event) above a threshold, up to a limit." },
  { term: "Retention", definition: "the amount of each claim the insurer keeps before reinsurance pays." },
  { term: "Quota share", definition: "reinsurance taking a fixed share of every policy's premium and claims." },
  { term: "Capital", definition: "money held back to absorb bad years; its owners expect a return." },
  { term: "Risk appetite statement", definition: "the board's limits on how much risk the book may carry." },
  { term: "Accumulation", definition: "many claims from one event adding up, such as a hailstorm." },
];

/** Every term Episode 14 introduces, for the glossary. */
export const ep14Glossary = [
  ...ep14SheetTerms,
  { term: "Layer", definition: "one slice of reinsurance cover, written 'limit xs retention': it pays the part of a claim between its bottom and its top." },
  { term: "Periodic payment order", definition: "in some markets, a court order to pay an injured person regular sums for life instead of one lump sum, so the claim's cost runs for decades." },
  { term: "Gross-to-net", definition: "the step from results before reinsurance (gross) to results after it (net): premium, claims and costs less the reinsurer's share." },
  { term: "Return on capital", definition: "the book's result divided by the capital it needs; owners compare it with what they could earn elsewhere." },
  { term: "Concentration", definition: "too much of the book in one place or one kind of risk, such as one region, car model or partner." },
];

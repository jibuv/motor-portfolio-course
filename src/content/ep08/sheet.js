/**
 * sheet.js — Episode 8 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep08SheetM = bibleFigures.ep08.matching;
const ep08SheetPos = bibleFigures.ep08.position.rows[0];

/** The cheat-sheet lines. */
export const ep08CheatLines = [
  { parts: [{ text: "Relative price", tone: "teal" }, { text: " = our price ÷ market average × 100" }], note: `Young drivers: ${formatThousands(ep08SheetPos.ours)} ÷ ${formatThousands(ep08SheetPos.market)} × 100 = ${formatFixed(ep08SheetPos.index, 1)}.` },
  { parts: [{ text: "Margin given up", tone: "ember" }, { text: " = cut × price × (1 − cost ratio)" }], note: `Matching 5%: 5% × ${formatThousands(ep08SheetM.premium)} × 0.70 = ${formatThousands(ep08SheetM.match.given_up)}, more than the margin of ${formatThousands(ep08SheetM.margin)}.` },
  { parts: [{ text: "Break-even sales gain", tone: "amber" }, { text: " = margin now ÷ margin after − 1" }], note: `Half way: ${formatThousands(ep08SheetM.hold.total_margin)} ÷ ${formatThousands(ep08SheetM.half.margin)} = ${formatFixed(ep08SheetM.half.breakeven_sales, 1)} sales per 100: +${formatFixed(ep08SheetM.half.breakeven_gain_pct, 1)}%.` },
  { parts: [{ text: "Predicted sales", tone: "lime" }, { text: " = (new ÷ old price) ^ elasticity" }], note: `0.975 ^ −3 = ${formatFixed(ep08SheetM.half.factor, 3)}: only +${formatFixed(ep08SheetM.half.predicted_gain_pct, 1)}%. Follow only if predicted beats break-even.` },
  { parts: [{ text: "Market price", tone: "plum" }, { text: " is a signal, not your loss cost" }], note: "A rival may be wrong, or buying growth. Know why before you move." },
  { parts: [{ text: "Soft market", tone: "plum" }, { text: " = prices falling; " }, { text: "hard market", tone: "amber" }, { text: " = prices rising" }], note: "Never share or agree prices with a rival." },
];

/** The six terms shown on the sheet. */
export const ep08SheetTerms = [
  { term: "Relative price", definition: "our price as a share of the market's average for similar customers, × 100." },
  { term: "Competitive position", definition: "where our prices stand against the market, segment by segment." },
  { term: "Break-even volume", definition: "the sales a price cut needs just to keep the same total margin." },
  { term: "Underwriting cycle", definition: "the long wave of market prices: years falling, then years rising." },
  { term: "Soft market", definition: "prices falling as insurers chase growth; margins thin." },
  { term: "Hard market", definition: "prices rising after losses; insurers turn risks away." },
];

/** Every term Episode 8 introduces, for the glossary. */
export const ep08Glossary = [
  ...ep08SheetTerms,
  { term: "Market index", definition: "an index of the market's average price over time, set to 100 at a starting month; published versions arrive late and average many customers." },
  { term: "Market share", definition: "our premium as a share of all the premium written in the market." },
  { term: "Quote share", definition: "the share of customers' searches (for example on comparison sites) in which we give a price." },
];

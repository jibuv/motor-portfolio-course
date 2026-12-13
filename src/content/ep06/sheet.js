/**
 * sheet.js — Episode 6 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep06SheetB = bibleFigures.ep06.blend;
const ep06SheetP = bibleFigures.ep06.pvm.premium;
const ep06SheetR = bibleFigures.ep06.pvm.result;
const ep06SheetM = bibleFigures.ep06.map;
const ep06SheetF = formatFixed;
const ep06SheetT = formatThousands;

/** The cheat-sheet lines. */
export const ep06CheatLines = [
  { parts: [{ text: "Book loss ratio", tone: "ember" }, { text: " = Σ share of premium × segment loss ratio" }], note: `Young drivers ${ep06SheetF(ep06SheetB.rows[0].share_before_pct, 1)}% → ${ep06SheetF(ep06SheetB.rows[0].share_after_pct, 1)}%: book ${ep06SheetF(ep06SheetB.before.loss_ratio_pct, 1)}% → ${ep06SheetF(ep06SheetB.after.loss_ratio_pct, 1)}%, no segment moved.` },
  { parts: [{ text: "Check segments first", tone: "amber" }, { text: " before blaming one" }], note: "A rise with every segment unchanged is mix, not deterioration." },
  { parts: [{ text: "Volume", tone: "teal" }, { text: " = old premium × change in policies ÷ old policies" }], note: `${ep06SheetT(ep06SheetP.before)} × ${ep06SheetT(ep06SheetP.pif_change)} ÷ ${ep06SheetT(ep06SheetP.pif_before)} = ${ep06SheetT(ep06SheetP.volume)}.` },
  { parts: [{ text: "Mix", tone: "plum" }, { text: " = new premium at old prices − old − volume; " }, { text: "price", tone: "amber" }, { text: " = rate × new" }], note: `${ep06SheetT(ep06SheetP.volume)} + ${ep06SheetT(ep06SheetP.mix)} + ${ep06SheetT(ep06SheetP.price)} = ${ep06SheetT(ep06SheetP.total)}, exactly.` },
  { parts: [{ text: "Volume is not profit", tone: "lime" }], note: `Result volume +${ep06SheetT(ep06SheetR.volume)}, mix −${ep06SheetT(-ep06SheetR.mix)}: growth in the thinnest segment.` },
  { parts: [{ text: "Thin cells", tone: "ember" }, { text: " need credibility before action" }], note: `Under ${ep06SheetM.thin_claims} claims, a cell's loss ratio may be luck.` },
];

/** The six terms shown on the sheet. */
export const ep06SheetTerms = [
  { term: "Mix", definition: "the shares of segments, channels or covers in the book; it moves the book's result with no segment changing." },
  { term: "Price-volume-mix", definition: "splitting a change into price, volume and mix parts that add up exactly to the total." },
  { term: "Profitability map", definition: "results laid out two ways at once, such as segment by channel, to find hot and cool cells." },
  { term: "Adverse selection", definition: "being cheapest where the risk is worst, so the book wins the risks others price higher." },
  { term: "Target segment", definition: "a segment, or cell, the book wants more of: cool and credible." },
  { term: "Growth strategy", definition: "where the book will grow, how, and what it will not chase." },
];

/** Every term Episode 6 introduces, for the glossary (mix and segment were met earlier). */
export const ep06Glossary = ep06SheetTerms.filter((t) => t.term !== "Mix");

/**
 * sheet.js — Episode 1 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep01SheetBook = bibleFigures.tiny_book.book;

/** The cheat-sheet lines. */
export const ep01CheatLines = [
  { parts: [{ text: "Loss cost", tone: "ember" }, { text: " = frequency × average claim" }], note: `Young drivers: ${formatFixed(bibleFigures.tiny_book.segments.young.frequency, 2)} × ${formatThousands(bibleFigures.tiny_book.segments.young.severity)} = ${formatThousands(bibleFigures.tiny_book.segments.young.loss_cost)} per policy.` },
  { parts: [{ text: "Loss ratio", tone: "ember" }, { text: " = loss cost ÷ premium" }], note: `The Tiny Book: ${formatFixed(ep01SheetBook.loss_ratio_pct, 1)}%.` },
  { parts: [{ text: "Left of every 100", tone: "lime" }, { text: " = 100 − loss ratio − running costs" }], note: `Young drivers: 100 − ${formatFixed(bibleFigures.tiny_book.segments.young.loss_ratio_pct, 1)} − 30 = ${formatFixed(bibleFigures.ep01.segments[0].left_per_100, 1)}, the thinnest.` },
  { parts: [{ text: "The highest premium", tone: "amber" }, { text: " is not the highest margin" }], note: `Mature drivers leave the most money; the book leaves ${formatThousands(bibleFigures.ep01.book_left)}.` },
  { parts: [{ text: "Levers", tone: "teal" }, { text: " move through the team that holds them" }], note: "Price, rules, product, channels, claims, reinsurance." },
  { parts: [{ text: "Good", tone: "plum" }, { text: " = profitable, growing where intended, fair, no surprises" }], note: "Growth outside appetite is not success." },
];

/** The six terms shown on the sheet. */
export const ep01SheetTerms = [
  { term: "Portfolio manager", definition: "owns a book's results: profit, growth, customers and risk." },
  { term: "Book", definition: "every policy of one kind an insurer holds." },
  { term: "Segment", definition: "a group of policies with similar risks, priced and watched separately." },
  { term: "Channel", definition: "a route by which customers buy, such as your website or another firm." },
  { term: "Levers", definition: "the things you can change to move results, through the team that holds each." },
  { term: "Appetite", definition: "which customers, and how much risk, the book wants." },
];

/** Every term Episode 1 introduces, for the glossary. */
export const ep01Glossary = [
  ...ep01SheetTerms,
  { term: "Trading", definition: "the day-to-day work of winning and keeping customers at the right price: watching volumes and prices, and reacting." },
  { term: "Stakeholders", definition: "the teams whose work moves the book or who must agree to a change: pricing, reserving, claims, finance, compliance and others." },
  { term: "Business rhythm", definition: "the cadence of the job: daily checks, weekly trading meetings, monthly results, quarterly reviews and the yearly plan." },
];

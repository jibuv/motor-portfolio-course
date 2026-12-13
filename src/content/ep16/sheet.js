/**
 * sheet.js — Episode 16 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep16SheetV = bibleFigures.ep16.volume;
const ep16SheetP = bibleFigures.ep16.payd;
const ep16SheetPa = bibleFigures.ep16.partner;
const ep16SheetRa = bibleFigures.scenarios.rate_adequacy;
const ep16SheetN = bibleFigures.scenarios.noise;
const ep16SheetM = (v) => formatThousands(v);

/** The cheat-sheet lines. */
export const ep16CheatLines = [
  { parts: [{ text: "Growth", tone: "ember" }, { text: " must earn at least the book's return on capital" }], note: `${ep16SheetM(ep16SheetV.extra_result)} on ${ep16SheetM(ep16SheetV.extra_capital)} capital is ${formatFixed(ep16SheetV.roc_extra_pct, 1)}%, against ${formatFixed(ep16SheetV.roc_book_pct, 1)}%.` },
  { parts: [{ text: "Rate gap", tone: "amber" }, { text: " = claims inflation ÷ rate" }], note: `${formatFixed(1 + ep16SheetRa.inflation_pct / 100, 2)} ÷ ${formatFixed(bibleFigures.scenarios.price_walk.rate_factor, 2)} = ${formatFixed(bibleFigures.ep05.squeeze.gap_factor, 4)}: ${formatFixed(ep16SheetRa.gap_pct, 2)}% a year.` },
  { parts: [{ text: "Noise", tone: "plum" }, { text: " = (claims − expected) ÷ sd" }], note: `(${ep16SheetN.high_month} − ${formatFixed(ep16SheetN.expected, 2)}) ÷ ${formatFixed(ep16SheetN.sd, 2)} = ${formatFixed(ep16SheetN.high_month_sds, 2)} sd; act on a pattern.` },
  { parts: [{ text: "Partner value", tone: "teal" }, { text: " = margin ÷ (1 − retention) − fee" }], note: `${ep16SheetM(ep16SheetPa.margin)} ÷ ${formatFixed(1 - ep16SheetPa.retention_pct / 100, 2)} − ${ep16SheetM(ep16SheetPa.fee)} = ${ep16SheetM(ep16SheetPa.value)} against ${ep16SheetM(ep16SheetPa.typical_value)}.` },
  { parts: [{ text: "Pay-as-you-drive", tone: "lime" }, { text: " = fixed + price per km × km" }], note: `${ep16SheetM(ep16SheetP.fixed)} + ${formatFixed(ep16SheetP.per_km, 2)} × ${ep16SheetM(ep16SheetP.base_km)} = ${ep16SheetM(ep16SheetP.flat)}; only the low half switching cuts the average to ${ep16SheetM(ep16SheetP.avg_after)}.` },
  { parts: [{ text: "Checklist", tone: "amber" }, { text: ": ten questions, run on a weekly to yearly rhythm" }], note: "Act where the cause is measured; watch the noise; plan the structural." },
];

/** The six terms shown on the sheet. */
export const ep16SheetTerms = [
  { term: "Electric vehicle", definition: "a car driven by a battery; repair, battery damage and total losses can lift the average claim." },
  { term: "Telematics", definition: "data from the car about where, when and how it is driven." },
  { term: "Usage-based insurance", definition: "cover whose price follows how, or how much, the car is used." },
  { term: "Climate volatility", definition: "weather claims that swing more from year to year." },
  { term: "Operating rhythm", definition: "your own regular calendar of reviews and decisions, from weekly to yearly." },
  { term: "Portfolio checklist", definition: "the short list of questions asked of every movement before acting." },
];

/** Every term Episode 16 introduces, for the glossary. */
export const ep16Glossary = [
  ...ep16SheetTerms,
  { term: "Pay-as-you-drive", definition: "usage-based insurance priced on distance: a fixed part plus a price per kilometre." },
  { term: "Connected car", definition: "a car with its own connection to the outside world, sending data about itself." },
  { term: "Autonomous features", definition: "systems that take over parts of the driving, such as steering or braking, from the driver." },
];

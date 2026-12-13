/**
 * sheet.js — Episode 15 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep15SheetF = bibleFigures.ep15;
const ep15SheetLong = ep15SheetF.tenure.rows[3];
const ep15SheetUk = ep15SheetF.dated[1];

/** The cheat-sheet lines. */
export const ep15CheatLines = [
  { parts: [{ text: "Differential", tone: "ember" }, { text: " = price ÷ equivalent new-business price − 1" }], note: `${formatThousands(ep15SheetLong.premium)} ÷ ${formatThousands(ep15SheetLong.enbp)} − 1 = ${formatFixed(ep15SheetLong.diff_pct, 1)}% for ${ep15SheetLong.name.toLowerCase()}.` },
  { parts: [{ text: "Renewal cap", tone: "plum" }, { text: ` (${ep15SheetUk.market}, ${ep15SheetUk.date}): renewal ≤ equivalent new-business price` }], note: `${formatThousands(ep15SheetF.renewal.quote)} → ${formatThousands(ep15SheetF.renewal.cap)}.` },
  { parts: [{ text: "Fair pricing", tone: "lime" }, { text: " = differences explained by risk or cost" }], note: "Not by loyalty, inertia or vulnerability." },
  { parts: [{ text: "Fair value", tone: "teal" }, { text: " = claims paid back, cover, service, costs" }], note: `Core ${formatFixed(ep15SheetF.fair_value.core_claims_per_100, 1)} of every 100; the add-on ${formatFixed(ep15SheetF.fair_value.addon_claims_per_100, 1)}.` },
  { parts: [{ text: "A paper", tone: "amber" }, { text: " = proposal, evidence, impact, fairness, sign-offs" }], note: "Missing evidence means defer, not approve." },
  { parts: [{ text: "Compliance", tone: "plum" }, { text: " is a design input, not a final stamp" }], note: "Complaints by theme are an early signal." },
];

/** The six terms shown on the sheet. */
export const ep15SheetTerms = [
  { term: "Conduct risk", definition: "the risk that the way the book is run harms customers." },
  { term: "Price differential", definition: "the gap between what two groups pay for the same risk." },
  { term: "Fair-value assessment", definition: "a check that what customers pay is reasonable for what they get." },
  { term: "Pricing committee", definition: "the group that approves price changes on the evidence." },
  { term: "Audit trail", definition: "the record of who decided what, when, on which evidence." },
  { term: "Model risk", definition: "the risk that a model is wrong, out of date or misused." },
];

/** Every term Episode 15 introduces, for the glossary. */
export const ep15Glossary = [
  ...ep15SheetTerms,
  { term: "Fair pricing", definition: "prices whose differences follow risk and cost, not a customer's loyalty, inertia or vulnerability." },
  { term: "Customer outcomes", definition: "what customers actually receive from a product, price and service, judged from their side." },
  { term: "Vulnerable customer", definition: "a customer whose health, life events, money troubles or low confidence make them more likely to be harmed." },
  { term: "Product governance", definition: "how a product is designed, approved, sold and reviewed, with an owner and a regular review." },
  { term: "Target market", definition: "the customers a product is designed for, and those it is not for." },
  { term: "Complaint", definition: "a customer saying something went wrong; counted by theme, complaints are an early signal of conduct problems." },
  { term: "Sign-off", definition: "a named person's recorded approval of their part of a change." },
];

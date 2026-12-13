/**
 * sheet.js — Episode 10 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep10SheetC = bibleFigures.ep10.channels;
const ep10SheetS = bibleFigures.ep10.scheme;
const ep10SheetD = ep10SheetC.rows.direct;

/** The cheat-sheet lines. */
export const ep10CheatLines = [
  { parts: [{ text: "Channel combined ratio", tone: "ember" }, { text: " = loss ratio + running costs + (acquisition cost ÷ premium)" }], note: `Direct: ${formatFixed(ep10SheetC.loss_ratio_pct, 1)} + ${ep10SheetC.running_costs_pct} + ${formatFixed(ep10SheetD.acquisition_pct, 1)} = ${formatFixed(ep10SheetD.combined_pct, 1)}.` },
  { parts: [{ text: "Payback", tone: "amber" }, { text: " = acquisition cost ÷ margin a year" }], note: `Direct: ${ep10SheetD.cost_per_sale} ÷ ${ep10SheetC.margin} = ${formatFixed(ep10SheetD.payback_years, 1)} years.` },
  { parts: [{ text: "Break-even commission", tone: "teal" }, { text: " = 100 − loss ratio − other costs" }], note: `${ep10SheetS.break_even_commission_pct}% for the scheme; it pays ${ep10SheetS.commission_pct}% now.` },
  { parts: [{ text: "More commission", tone: "plum" }, { text: " applies to all the partner's premium" }], note: `${ep10SheetS.ask_points} points for ${ep10SheetS.ask_volume_pct}% more volume: result ${formatThousands(ep10SheetS.now.result)} falls to ${formatThousands(ep10SheetS.ask.result)}.` },
  { parts: [{ text: "Terms reward what they measure", tone: "lime" }, { text: "; count every claim" }], note: "A premium bonus pays for volume; paid claims pay for delay." },
  { parts: [{ text: "Delegated authority", tone: "amber" }, { text: " needs limits, reports, audits and action" }], note: `${bibleFigures.ep10.authority.outside} of ${bibleFigures.ep10.authority.sample} files outside authority is a finding, not a footnote.` },
];

/** The six terms shown on the sheet. */
export const ep10SheetTerms = [
  { term: "Acquisition cost", definition: "what it costs to win one new customer, counted per sale." },
  { term: "Broker", definition: "an intermediary that sells for the customer across several insurers, paid commission." },
  { term: "Affinity scheme", definition: "a deal to sell to the members of a group, such as a club or employer." },
  { term: "Delegated authority", definition: "a partner's power to price, sell or settle claims in your name, within written limits." },
  { term: "Profit share", definition: "a payment to a partner out of the profit on its business." },
  { term: "Partner scorecard", definition: "each partner's volume, loss ratio, commission, combined ratio and result side by side." },
];

/** Every term Episode 10 introduces, for the glossary. */
export const ep10Glossary = [
  ...ep10SheetTerms,
  { term: "Partnership", definition: "a standing deal with a firm that sells your cover beside its own products." },
  { term: "Embedded insurance", definition: "cover sold as a step inside another purchase, such as buying a car." },
  { term: "Break-even commission", definition: "the commission rate at which a partner's business just breaks even: 100 minus the loss ratio minus other costs." },
];

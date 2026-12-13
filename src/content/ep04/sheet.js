/**
 * sheet.js — Episode 4 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep04ShF = bibleFigures.ep04.funnel;
const ep04ShSl = bibleFigures.ep04.slider;
const ep04ShSite = bibleFigures.ep04.site;
const ep04ShW = bibleFigures.ep04.week;
const ep04ShD = formatFixed;
const ep04ShT = formatThousands;
const ep04ShStop = (c) => ep04ShSl.stops.find((s) => s.change_pct === c);

/** The cheat-sheet lines. */
export const ep04CheatLines = [
  { parts: [{ text: "Conversion rate", tone: "amber" }, { text: " = sales ÷ quotes" }], note: `${ep04ShT(ep04ShF.sales)} ÷ ${ep04ShT(ep04ShF.quotes)} = ${ep04ShD(ep04ShF.conversion_pct, 1)}%.` },
  { parts: [{ text: "Retention rate", tone: "teal" }, { text: " = renewed ÷ invited; lapse rate = 100% − retention" }], note: `${ep04ShT(ep04ShF.renewed)} ÷ ${ep04ShT(ep04ShF.invited)} = ${ep04ShD(ep04ShF.retention_pct, 1)}%; lapse ${ep04ShD(ep04ShF.lapse_pct, 1)}%.` },
  { parts: [{ text: "Next year", tone: "lime" }, { text: " = renewed + new sales, less mid-term cancellations" }], note: `${ep04ShT(ep04ShF.renewed)} + ${ep04ShT(ep04ShF.sales)} = ${ep04ShT(ep04ShF.pif_next)}, +${ep04ShD(ep04ShF.pif_change_pct, 1)}%; less ${ep04ShT(ep04ShF.mid_term)} = ${ep04ShT(ep04ShF.pif_after_mid_term)}, +${ep04ShD(ep04ShF.after_mid_term_change_pct, 1)}%.` },
  { parts: [{ text: "To stand still", tone: "ember" }, { text: ", sales must equal the lapses" }], note: `${ep04ShT(ep04ShF.standstill_sales)} ÷ ${ep04ShT(ep04ShF.quotes)} = ${ep04ShD(ep04ShF.standstill_conversion_pct, 1)}% conversion.` },
  { parts: [{ text: "Elasticity", tone: "plum" }, { text: `: conversion × (1 + price change) to the power ${ep04ShD(ep04ShSl.elasticity, 0)}` }], note: `−5%: ${ep04ShD(ep04ShSl.base_conversion_pct, 1)}% × ${ep04ShD(ep04ShStop(-5).factor, 3)} = ${ep04ShD(ep04ShStop(-5).conversion_pct, 2)}%; +5%: ${ep04ShD(ep04ShStop(5).conversion_pct, 2)}%.` },
  { parts: [{ text: "Volumes fell?", tone: "amber" }, { text: " Check price (rank), market (all requests), system" }], note: `Down ${ep04ShD(-ep04ShW.change_pct, 0)}% with rank ${ep04ShW.rank} and requests at ${ep04ShW.market_index}: the market. Rank ${ep04ShSite.rank_before} → ${ep04ShSite.rank_after} came from a ${ep04ShT(ep04ShSite.gap_to_first)} gap.` },
];

/** The six terms shown on the sheet. */
export const ep04SheetTerms = [
  { term: "Conversion rate", definition: "the share of quotes that become sales: sales ÷ quotes." },
  { term: "Retention rate", definition: "the share of renewal invitations that end in a renewal; the lapse rate is what remains." },
  { term: "Mid-term cancellation", definition: "a policy ended by the customer before its year is up, so it never reaches a renewal invitation." },
  { term: "Rank position", definition: "where your price stands on a comparison site's list, cheapest first." },
  { term: "Elasticity", definition: "how strongly sales react to price; at −3 a 1% rise cuts conversion about 3%." },
  { term: "Seasonality", definition: "a pattern that repeats across the calendar year, such as quote peaks in particular months." },
];

/** Every term Episode 4 introduces, for the glossary. */
export const ep04Glossary = [
  ...ep04SheetTerms,
  { term: "Quote", definition: "the price an insurer offers one person who asked for cover." },
  { term: "Sales", definition: "new policies written: quotes that the customer accepted." },
  { term: "Decline", definition: "a quote request the insurer refuses to price, because the risk is outside its rules or appetite." },
  { term: "Referral", definition: "a quote request sent to an underwriter to decide by hand instead of being priced automatically." },
  { term: "Renewal invitation", definition: "the offer sent to a customer, before the policy ends, to renew for another year." },
  { term: "Lapse rate", definition: "the share of renewal invitations that are not taken up: 100% less the retention rate." },
  { term: "Price-comparison site", definition: "a website that lists many insurers' prices for one customer, cheapest first, with a link to buy." },
  { term: "Aggregator", definition: "another name for a price-comparison site: it gathers many insurers' prices in one place." },
];

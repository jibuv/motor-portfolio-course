/**
 * questions_test.js — Episode 11 quiz, acting and measuring: the action cycle in order, the
 * standard error of a gap, reading a price test, choosing the lever from a diagnosis, and what
 * spoils a before-and-after comparison.
 */

import { formatFixed } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep11Rq(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep11Nq = (v, p) => formatFixed(v, p);

/** Q6. The action cycle, in order. */
export function ep11Q06(rng) {
  const steps = [["diagnose", "Diagnose the cause"], ["options", "List the levers that reach it"], ["impact", "Estimate each lever's impact"],
    ["decide", "Decide, with the team that holds the lever"], ["implement", "Implement through change control"], ["measure", "Measure against the estimate"]];
  let items = rng.shuffle(steps.map(([id, text]) => ({ id, text })));
  if (items[0].id === "diagnose") items = [...items.slice(1), items[0]];
  return { id: "ep11-q06", concept: "The action cycle", fromEpisode: 11, format: "order",
    prompt: "Put the steps of the action cycle in order, first to last.",
    items, answer: steps.map(([id]) => id),
    explain: "Diagnose, list the options, estimate the impact, decide, implement, measure. The estimate comes before the decision, and the measurement is checked against the estimate written down beforehand." };
}

/** Q7. The standard error of a gap between two groups. */
export function ep11Q07(rng) {
  const a = rng.int(8, 40) / 100;
  const b = ep11Rq(a + rng.int(-6, 6) / 100, 2);
  const answer = ep11Rq(Math.sqrt(a * a + b * b), 2);
  return { id: "ep11-q07", concept: "Standard error of a gap", fromEpisode: 11, format: "numeric",
    prompt: `In a price test the control group's conversion has a standard error of ${ep11Nq(a, 2)} points and the treated group's ${ep11Nq(b, 2)} points. What is the standard error of the gap between them, to two decimals?`,
    answer, tolerance: 0.005, unit: "points",
    explain: `The two groups wobble independently, so square, add and take the square root: √(${ep11Nq(a, 2)}² + ${ep11Nq(b, 2)}²) = √(${ep11Nq(a * a, 4)} + ${ep11Nq(b * b, 4)}) = ${ep11Nq(answer, 2)} points. Not ${ep11Nq(a + b, 2)}: errors do not simply add.` };
}

/** Q8. Read a price test: is the gap beyond about 2 standard errors? */
export function ep11Q08(rng) {
  const control = rng.int(280, 340) / 100;
  const real = rng.next() < 0.5;
  const se = rng.int(12, 30) / 100;
  const ratio = real ? rng.int(26, 40) / 10 : rng.int(4, 14) / 10;
  const gap = ep11Rq(se * ratio, 2);
  const treated = ep11Rq(control - gap, 2);
  const ses = ep11Rq(gap / se, 1);
  return { id: "ep11-q08", concept: "Reading a price test", fromEpisode: 11, format: "choice",
    prompt: `A price test splits quotes at random. The gap is ${ep11Nq(gap, 2)} points and its standard error ${ep11Nq(se, 2)} points. What do you conclude?`,
    picture: { kind: "bars", title: "Conversion in each group", max: 4, rows: [
      { label: "Control", value: control, text: `${ep11Nq(control, 2)}%`, tone: "premium" },
      { label: "Treated", value: treated, text: `${ep11Nq(treated, 2)}%`, tone: "young" }] },
    options: rng.shuffle([
      { id: "real", text: "The price changed conversion: the gap is beyond about 2 standard errors", why: real ? `Right: ${ep11Nq(gap, 2)} ÷ ${ep11Nq(se, 2)} = ${ep11Nq(ses, 1)}, rarely luck.` : `No: ${ep11Nq(gap, 2)} ÷ ${ep11Nq(se, 2)} = ${ep11Nq(ses, 1)}, within the reach of luck.` },
      { id: "luck", text: "Not proven yet: luck could easily make a gap this size", why: real ? `No: ${ep11Nq(ses, 1)} standard errors is well beyond what luck usually does.` : `Right: ${ep11Nq(ses, 1)} standard errors; keep the test running.` },
      { id: "before", text: "Compare with last month instead: that is more reliable", why: "No: before-and-after mixes the price with the season and rivals; the random split is the reliable comparison." },
    ]), answer: real ? "real" : "luck",
    explain: `Divide the gap by its standard error: ${ep11Nq(gap, 2)} ÷ ${ep11Nq(se, 2)} = ${ep11Nq(ses, 1)}. Beyond about 2, the gap is rarely luck (about 1 time in 20); below, the test cannot yet tell.` };
}

const ep11Cases = [
  { id: "young", row: ["Young drivers", "+3.1", "frequency up, every channel"], answer: "relativity",
    text: "Young drivers explain most of the gap: their claim frequency rose in every channel." },
  { id: "partner", row: ["One partner's customers", "+2.8", "claims twice the book's rate"], answer: "rule",
    text: "One partner's new customers explain most of the gap: they claim twice as often as the book's." },
  { id: "repair", row: ["Every segment", "+1.0 each", "average claim up, repair costs"], answer: "base",
    text: "Every segment is up by a similar amount: the average claim rose with repair costs." },
];

/** Q9. Which lever first, from a diagnosis. */
export function ep11Q09(rng) {
  const c = rng.pick(ep11Cases);
  const why = {
    relativity: "a relativity moves one segment's price only",
    rule: "an underwriting rule or the partner's terms reach one source of business only",
    base: "a base rate moves every segment, which is right when every segment is affected",
    marketing: "marketing changes volume, not the claims behind the gap",
  };
  return { id: "ep11-q09", concept: "Choosing the lever from a diagnosis", fromEpisode: 11, format: "choice",
    prompt: `The loss ratio is 4 points above plan. ${c.text} Which lever do you pull first?`,
    picture: { kind: "table", title: "Where the 4 points come from", header: ["Where", "Points", "Cause"], rows: [c.row] },
    options: rng.shuffle([
      { id: "relativity", text: "A rate change for one segment (its relativity)" },
      { id: "rule", text: "An underwriting rule, or new terms, for one source" },
      { id: "base", text: "The base rate for every segment" },
      { id: "marketing", text: "Cut marketing spend" },
    ].map((o) => ({ ...o, why: o.id === c.answer ? `Right: ${why[o.id]}, and it reaches this cause.` : `Not first: ${why[o.id]}, which does not fit this cause.` }))),
    answer: c.answer,
    explain: "Pick the narrowest lever that reaches the cause: one segment's frequency points to its relativity; one source of business points to a rule or its terms; a rise in every segment points to the base rate (with a claims initiative on repair costs). Then estimate the impact before pulling it." };
}

const ep11Spoilers = [
  ["season", "The usual seasonal dip in the same month"],
  ["rival", "A rival changing its prices the same week"],
  ["other", "Another lever pulled the same week"],
  ["mixnew", "A different mix of customers asking for quotes"],
];
const ep11Safe = [
  ["random", "Quotes split at random between two prices"],
  ["testq", "Test quotes checked before go-live"],
  ["written", "The expected impact written down beforehand"],
];

/** Q10. What can make a before-and-after comparison misleading? */
export function ep11Q10(rng) {
  const yes = rng.shuffle(ep11Spoilers).slice(0, 3);
  const no = rng.shuffle(ep11Safe).slice(0, 2);
  return { id: "ep11-q10", concept: "Why before-and-after misleads", fromEpisode: 11, format: "multiSelect",
    prompt: "Conversion fell after a price rise. Which of these could make a simple before-and-after comparison misleading? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "Yes: it moves conversion too, and before-and-after cannot separate it from the price." })),
      ...no.map(([id, text]) => ({ id, text, why: "No: this is good practice that helps measurement, not a reason the comparison misleads." }))]),
    answer: yes.map(([id]) => id),
    explain: "Before-and-after blends the price with everything else that changed: season, rivals, other levers, the mix of customers. A control group, made by splitting quotes at random, sees all of those too, so the gap between the groups is the price's effect plus chance." };
}

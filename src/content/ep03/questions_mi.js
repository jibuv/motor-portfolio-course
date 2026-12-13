/**
 * questions_mi.js — Episode 3 quiz, the MI itself: leading and lagging indicators, what to do
 * when a trigger fires, reconciling MI with finance, a control-chart check with one wrong line,
 * and designing a pack people act on.
 */

import { formatThousands } from "../../domain/format.js";
import { ep03R, ep03F } from "./questions_noise.js";

const ep03Leading = [["mix", "New policies by segment this week"], ["price", "Your prices against rivals' this week"], ["volume", "New policies sold each day"], ["renew", "Share of renewal letters accepted so far this month"]];
const ep03Lagging = [["lr", "Loss ratio for last year's accidents"], ["paid", "Claims paid to date"], ["result", "The year's underwriting result"], ["dev", "Prior-year development"]];

/** Q6. Which are leading indicators? */
export function ep03Q06(rng) {
  const yes = rng.shuffle(ep03Leading).slice(0, 2);
  const no = rng.shuffle(ep03Lagging).slice(0, 3);
  return { id: "ep03-q06", concept: "Leading and lagging indicators", fromEpisode: 3, format: "multiSelect",
    prompt: "Which of these are leading indicators? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "Leading: it moves the week customers decide, before any claims arrive." })),
      ...no.map(([id, text]) => ({ id, text, why: "Lagging: it settles only as claims arrive and are paid, months or years later." }))]),
    answer: yes.map(([id]) => id),
    explain: "Leading indicators describe what customers are doing now: who buys, at what price, who renews. Lagging indicators, such as loss ratios, results and development, confirm later what that business cost." };
}

/** Q7. A trigger fires: put the steps in order. */
export function ep03Q07() {
  const items = [["data", "Check the figure reconciles with finance"], ["noise", "Check whether the move is beyond noise"], ["cause", "Cut the numbers to find where it comes from"], ["act", "Agree an action with the team that holds the lever"]];
  return { id: "ep03-q07", concept: "What to do when a trigger fires", fromEpisode: 3, format: "order",
    prompt: "A tile has turned amber. Put these steps in the order you take them.",
    items: items.map(([id, text]) => ({ id, text })), answer: items.map(([id]) => id),
    explain: "Data first (the cheapest and most common cause), then noise (is it beyond the control limits?), then the cause (cut by segment, channel, cover), then act through the lever's owner." };
}

/** Q8. Restated premium against plan after reconciliation. */
export function ep03Q08(rng) {
  const plan = rng.int(30, 60) * 10000;
  const mi = Math.round((plan * rng.int(900, 960)) / 1000 / 1000) * 1000;
  const late = rng.int(5, 20) * 1000;
  const restated = mi + late;
  const answer = ep03R((restated / plan - 1) * 100, 1);
  return { id: "ep03-q08", concept: "Reconciling MI with finance", fromEpisode: 3, format: "numeric",
    prompt: "The MI showed premium short of plan. Finance found policies sold in the month but loaded late (table). After restating, how far is premium from plan, in %, to one decimal? (Negative if short.)",
    picture: { kind: "table", title: "This month's premium", header: ["Item", "Amount"], rows: [["Plan", formatThousands(plan)], ["MI", formatThousands(mi)], ["Loaded late", formatThousands(late)]] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Restated premium ${formatThousands(mi)} + ${formatThousands(late)} = ${formatThousands(restated)}. Against plan: ${formatThousands(restated)} ÷ ${formatThousands(plan)} − 1 = ${ep03F(answer, 1)}%. The MI alone said ${ep03F(ep03R((mi / plan - 1) * 100, 1), 1)}%.` };
}

/** Q9. Spot the wrong line in a control-chart check. */
export function ep03Q09(rng) {
  const pif = rng.int(6, 24) * 100;
  const freq = rng.pick([0.1, 0.12, 0.15, 0.2]);
  const perMonth = ep03R(pif / 12, 2);
  const expected = ep03R(perMonth * freq, 2);
  const sd = ep03R(Math.sqrt(expected), 2);
  const upper = ep03R(expected + ep03R(2 * sd, 2), 2);
  const wrong = rng.pick(["expected", "sd", "upper"]);
  const lines = [
    { id: "expected", text: `Expected = ${ep03F(perMonth, 2)} × ${ep03F(freq, 2)} = ${ep03F(wrong === "expected" ? ep03R(expected * 12, 2) : expected, 2)} claims a month` },
    { id: "sd", text: `Standard deviation = √${ep03F(expected, 2)} = ${ep03F(wrong === "sd" ? ep03R(expected / 2, 2) : sd, 2)}` },
    { id: "upper", text: `Upper 2 sd limit = ${ep03F(expected, 2)} + 2 × ${ep03F(sd, 2)} = ${ep03F(wrong === "upper" ? ep03R(expected + sd, 2) : upper, 2)}` },
  ];
  const fix = { expected: `${ep03F(perMonth, 2)} × ${ep03F(freq, 2)} = ${ep03F(expected, 2)}`, sd: `√${ep03F(expected, 2)} = ${ep03F(sd, 2)}`, upper: `${ep03F(expected, 2)} + 2 × ${ep03F(sd, 2)} = ${ep03F(upper, 2)}` }[wrong];
  return { id: "ep03-q09", concept: "Checking control-chart arithmetic", fromEpisode: 3, format: "spotError",
    prompt: `A colleague set up a control chart for ${formatThousands(pif)} policies (${ep03F(perMonth, 2)} a month) with a claim frequency of ${ep03F(freq, 2)}. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Monthly expected count = policies a month × frequency; sd = its square root; limits = expected ± 2 sd.` };
}

/** Q10. A pack nobody acts on. */
export function ep03Q10(rng) {
  const n = rng.pick([40, 55, 70, 90]);
  return { id: "ep03-q10", concept: "Designing MI people act on", fromEpisode: 3, format: "choice",
    prompt: `The monthly pack has ${n} KPIs, no tolerances, and two teams define premium differently. Meetings end without decisions. What is the best fix?`,
    options: rng.shuffle([
      { id: "few", text: "A few key tiles, each with a written definition, a tolerance, a trigger and an owner", why: "Right: fewer numbers, agreed definitions and triggers turn reading into action." },
      { id: "more", text: "Add more KPIs so nothing is missed", why: "No: more numbers without triggers make it harder to see what needs action." },
      { id: "colour", text: "Colour every KPI red or green by eye each month", why: "No: RAG needs tolerances agreed in advance, or it becomes opinion." },
    ]), answer: "few",
    explain: "A pack works when each number has one written definition, an expected value, a tolerance that fires a trigger, and an owner who must respond. Too many KPIs and no triggers is a classic failure." };
}

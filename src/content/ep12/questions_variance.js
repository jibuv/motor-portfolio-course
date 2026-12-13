/**
 * questions_variance.js — Episode 12 quiz, explaining the year: a bridge table to fill, a
 * waterfall with one wrong line, plan versus reforecast, which inputs are assumptions, and the
 * value of one point of inflation read from a sensitivity.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep12Rv(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep12Mv = (v) => formatThousands(v);
const ep12Nv = (v, p) => formatFixed(v, p);

/** A month against plan with figures that split exactly. */
function ep12Month(rng) {
  const plan = rng.int(30, 60) * 10000;
  const gap = -rng.int(1, 5) * 5000;
  const planLr = rng.pick([60, 61, 62, 63]);
  const pts = rng.pick([1, 1.5, 2, 2.5, 3]);
  const actual = plan + gap;
  const margin = 100 - planLr - 30;
  const planRes = ep12Rv(plan * margin / 100, 0);
  const actRes = ep12Rv(actual * (margin - pts) / 100, 0);
  const vol = ep12Rv(gap * margin / 100, 0);
  const lr = ep12Rv(-actual * pts / 100, 0);
  return { plan, actual, gap, planLr, pts, margin, planRes, actRes, vol, lr };
}

/** Q6. Fill the bridge: volume variance, loss-ratio effect and total. */
export function ep12Q06(rng) {
  const m = ep12Month(rng);
  return { id: "ep12-q06", concept: "Splitting a variance", fromEpisode: 12, format: "table",
    prompt: `Plan: premium ${ep12Mv(m.plan)}, loss ratio ${ep12Nv(m.planLr, 1)}%. Actual: premium ${ep12Mv(m.actual)}, loss ratio ${ep12Nv(m.planLr + m.pts, 1)}%. Costs 30%. Fill in (adverse negative).`,
    rows: [{ id: "vol", label: "Volume variance", value: null }, { id: "lr", label: "Loss-ratio effect", value: null }, { id: "total", label: "Total variance", value: null }],
    answer: { vol: m.vol, lr: m.lr, total: m.vol + m.lr }, tolerance: 0.5,
    explain: `Planned margin 100 − ${m.planLr} − 30 = ${m.margin}%. Volume ${ep12Mv(m.gap)} × ${m.margin}% = ${ep12Mv(m.vol)}. Loss ratio −${ep12Mv(m.actual)} × ${ep12Nv(m.pts, 1)}% = ${ep12Mv(m.lr)}. Total ${ep12Mv(m.vol + m.lr)}, which is actual ${ep12Mv(m.actRes)} − plan ${ep12Mv(m.planRes)}.` };
}

/** Q7. Spot the wrong line in a waterfall whose every step is worked. */
export function ep12Q07(rng) {
  const m = ep12Month(rng);
  const price = m.pts <= 1 ? 0.5 : rng.pick([0.5, 1]);
  const claims = ep12Rv(m.pts - price, 1);
  const pPrice = ep12Rv(-m.actual * price / 100, 0);
  const pClaims = ep12Rv(-m.actual * claims / 100, 0);
  const actual = m.planRes + m.vol + pPrice + pClaims;
  const wrong = rng.pick(["vol", "price", "claims", "actual"]);
  const bump = (id, v) => (id === wrong ? v - 1000 : v);
  const lines = [
    { id: "vol", text: `Volume variance = ${ep12Mv(m.gap)} × ${m.margin}% = ${ep12Mv(bump("vol", m.vol))}` },
    { id: "price", text: `Price variance = −${ep12Mv(m.actual)} × ${ep12Nv(price, 1)}% = ${ep12Mv(bump("price", pPrice))}` },
    { id: "claims", text: `Claims variance = −${ep12Mv(m.actual)} × ${ep12Nv(claims, 1)}% = ${ep12Mv(bump("claims", pClaims))}` },
    { id: "actual", text: `Actual = ${ep12Mv(m.planRes)} + the three variances = ${ep12Mv(bump("actual", actual))}` },
  ];
  const fix = { vol: `${ep12Mv(m.gap)} × ${m.margin}% = ${ep12Mv(m.vol)}`, price: `−${ep12Mv(m.actual)} × ${ep12Nv(price, 1)}% = ${ep12Mv(pPrice)}`,
    claims: `−${ep12Mv(m.actual)} × ${ep12Nv(claims, 1)}% = ${ep12Mv(pClaims)}`, actual: `${ep12Mv(m.planRes)} ${ep12Mv(m.vol)} ${ep12Mv(pPrice)} ${ep12Mv(pClaims)} = ${ep12Mv(actual)}` }[wrong];
  return { id: "ep12-q07", concept: "A waterfall that sums", fromEpisode: 12, format: "spotError",
    prompt: `Plan: premium ${ep12Mv(m.plan)}, result ${ep12Mv(m.planRes)}. Actual premium ${ep12Mv(m.actual)}. The extra ${ep12Nv(m.pts, 1)} loss-ratio points split into price ${ep12Nv(price, 1)} and claims ${ep12Nv(claims, 1)}. Which line is wrong?`,
    lines, answer: wrong,
    explain: `The wrong line should read ${fix}. Check each step's arithmetic; then the bridge must sum from plan to actual.` };
}

/** Q8. Plan and reforecast after a run of misses. */
export function ep12Q08(rng) {
  const months = rng.pick([3, 4, 5]);
  return { id: "ep12-q08", concept: "Plan versus reforecast", fromEpisode: 12, format: "choice",
    prompt: `For ${months} months running, the claims variance has been adverse by about the same amount. What do you do with the plan and the forecast?`,
    options: rng.shuffle([
      { id: "hold", text: "Keep the plan, reforecast the year, and act on the claims trend", why: "Right: the plan stays as the yardstick, the reforecast tells the truth about the year, and the action tackles the cause." },
      { id: "rewrite", text: "Rewrite the plan so the variances disappear", why: "No: changing the plan to hide a miss is the classic trap; nobody learns why the year went wrong." },
      { id: "wait", text: "Wait for the year end before changing any view", why: `No: ${months} months of the same variance is a trend; the forecast should reflect it now.` },
    ]), answer: "hold",
    explain: "The plan answers 'how are we doing against what we agreed?' and must stay fixed. The forecast answers 'where will we end?' and must move with the evidence. A repeated variance needs both, plus an action plan." };
}

const ep12Assumptions = [["infl", "Claims inflation next year"], ["rate", "The rate plan"], ["ret", "Retention rate"], ["conv", "Conversion rate"], ["ulr", "Ultimate loss ratios of past years"]];
const ep12NotAssumptions = [["lastres", "Last month's actual result"], ["variance", "This month's variance against plan"], ["booked", "Premium already written this year"]];

/** Q9. Which inputs are assumptions in next year's plan? */
export function ep12Q09(rng) {
  const yes = rng.shuffle(ep12Assumptions).slice(0, 3);
  const no = rng.shuffle(ep12NotAssumptions).slice(0, 2);
  return { id: "ep12-q09", concept: "Plan assumptions", fromEpisode: 12, format: "multiSelect",
    prompt: "Which of these are assumptions you must state in next year's plan? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "An assumption: a reasoned guess about next year, supplied by pricing, reserving or the funnel." })),
      ...no.map(([id, text]) => ({ id, text, why: "Not an assumption: it is already known, a fact about the past." }))]),
    answer: yes.map(([id]) => id),
    explain: "Assumptions are the guesses a plan rests on: rate plan and claims trend from pricing, past years' ultimate loss ratios from reserving, retention and conversion from the funnel. Facts already recorded are inputs to check against, not assumptions." };
}

/** Q10. The value of one point of claims inflation, read from a sensitivity (picture: bars). */
export function ep12Q10(rng) {
  const exposure = rng.int(50, 120) * 100;
  const cost = rng.int(3000, 4500) / 10;
  const perPoint = ep12Rv(exposure * cost / 100, 0);
  const lowInfl = rng.pick([8, 9, 10]);
  const spread = rng.pick([2, 3, 4]);
  const base = rng.int(30, 60) * 10000;
  const high = base - spread * perPoint;
  return { id: "ep12-q10", concept: "Sensitivity to claims inflation", fromEpisode: 12, format: "numeric",
    prompt: `The chart shows the planned result at ${lowInfl}% and at ${lowInfl + spread}% claims inflation. How much result is one point of claims inflation worth?`,
    picture: { kind: "bars", title: "Planned result", rows: [
      { label: `${lowInfl}% inflation`, value: base, text: ep12Mv(base), tone: "profit" },
      { label: `${lowInfl + spread}% inflation`, value: high, text: ep12Mv(high), tone: "claims" }] },
    answer: perPoint, tolerance: 0.5,
    explain: `(${ep12Mv(base)} − ${ep12Mv(high)}) ÷ ${spread} = ${ep12Mv(spread * perPoint)} ÷ ${spread} = ${ep12Mv(perPoint)} for each point. It is also vehicle-years × loss cost × 1%: the number to watch when pricing revises its trend.` };
}

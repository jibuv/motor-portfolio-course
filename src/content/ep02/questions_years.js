/**
 * questions_years.js — Episode 2 quiz, the bases: accident year versus calendar year, a
 * calendar-year loss ratio with prior-year development, a P&L check with one wrong line, what
 * belongs in claims incurred, and gross versus net of reinsurance.
 */

import { ep02R, ep02M, ep02F, ep02K } from "./questions_ledger.js";

/** Q6. The calendar result improved: is the business better? */
export function ep02Q06(rng) {
  const last = ep02R(rng.int(570, 620) / 10, 1);
  const rise = ep02R(rng.int(8, 25) / 10, 1);
  const release = ep02R(rise + rng.int(8, 20) / 10, 1);
  const ay = ep02R(last + rise, 1);
  const cal = ep02R(ay - release, 1);
  return { id: "ep02-q06", concept: "Accident year versus calendar year", fromEpisode: 2, format: "choice",
    prompt: `The calendar-year loss ratio fell from ${ep02F(last, 1)}% to ${ep02F(cal, 1)}%. The table shows the detail. What is the best reading?`,
    picture: { kind: "table", title: "Loss ratios (% of premium)", header: ["Basis", "Last year", "This year"],
      rows: [["Calendar", `${ep02F(last, 1)}%`, `${ep02F(cal, 1)}%`], ["Accident", `${ep02F(last, 1)}%`, `${ep02F(ay, 1)}%`], ["Release", "", `${ep02F(release, 1)} pts`]] },
    options: rng.shuffle([
      { id: "worse", text: "Worse: this year's accidents cost more; a reserve release flatters the calendar year", why: `Right: the accident year rose ${ep02F(rise, 1)} points; the release of ${ep02F(release, 1)} points belongs to last year.` },
      { id: "better", text: "Better: the loss ratio fell, so the underwriting improved", why: "No: the fall comes from re-estimating old claims, not from this year's business." },
      { id: "same", text: "No change: releases and new claims always cancel out", why: "No: they are separate. Here the release is bigger than the deterioration, so they do not cancel." },
    ]), answer: "worse",
    explain: `Calendar change = accident-year change − release = +${ep02F(rise, 1)} − ${ep02F(release, 1)} = ${ep02F(ep02R(rise - release, 1), 1)} points. The business written this year is worse; the improvement is prior-year development.` };
}

/** Q7. Calendar-year loss ratio from accident-year claims and prior-year development. */
export function ep02Q07(rng) {
  const premium = rng.int(30, 80) * 100000;
  const ay = ep02K(premium * rng.int(580, 680) / 1000);
  const dev = rng.int(5, 25) * 10000;
  const release = rng.next() < 0.6;
  const cal = release ? ay - dev : ay + dev;
  const answer = ep02R((cal / premium) * 100, 1);
  return { id: "ep02-q07", concept: "Calendar-year loss ratio", fromEpisode: 2, format: "numeric",
    prompt: `Premium ${ep02M(premium)}. This year's accidents are estimated at ${ep02M(ay)}. Reserving ${release ? "lowered" : "raised"} last year's estimate by ${ep02M(dev)}. What is the calendar-year loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%",
    explain: `Calendar-year claims = ${ep02M(ay)} ${release ? "−" : "+"} ${ep02M(dev)} = ${ep02M(cal)}. Loss ratio = ${ep02M(cal)} ÷ ${ep02M(premium)} = ${ep02F(answer, 1)}%. The accident-year loss ratio is ${ep02F(ep02R((ay / premium) * 100, 1), 1)}%.` };
}

/** Q8. Spot the wrong line in a P&L check. */
export function ep02Q08(rng) {
  const premium = rng.int(30, 70) * 100000;
  const claims = ep02K(premium * rng.int(580, 660) / 1000);
  const commission = ep02R(premium * 0.12, 0);
  const other = ep02R(premium * 0.18, 0);
  const lr = ep02R((claims / premium) * 100, 1);
  const combined = ep02R(lr + 30, 1);
  const result = premium - claims - commission - other;
  const wrong = rng.pick(["commission", "lr", "combined", "result"]);
  const lines = [
    { id: "commission", text: `Commission = 12% × ${ep02M(premium)} = ${ep02M(wrong === "commission" ? commission * 10 : commission)}` },
    { id: "lr", text: `Loss ratio = ${ep02M(claims)} ÷ ${ep02M(premium)} = ${ep02F(wrong === "lr" ? lr + 3 : lr, 1)}%` },
    { id: "combined", text: `Combined ratio = ${ep02F(lr, 1)} + 12.0 + 18.0 = ${ep02F(wrong === "combined" ? lr + 12 : combined, 1)}%` },
    { id: "result", text: `Result = ${ep02M(premium)} − ${ep02M(claims)} − ${ep02M(commission)} − ${ep02M(other)} = ${ep02M(wrong === "result" ? result + commission : result)}` },
  ];
  const fix = { commission: `12% × ${ep02M(premium)} = ${ep02M(commission)}`, lr: `${ep02M(claims)} ÷ ${ep02M(premium)} = ${ep02F(lr, 1)}%`,
    combined: `${ep02F(lr, 1)} + 12.0 + 18.0 = ${ep02F(combined, 1)}%`, result: `${ep02M(premium)} − ${ep02M(claims)} − ${ep02M(commission)} − ${ep02M(other)} = ${ep02M(result)}` }[wrong];
  return { id: "ep02-q08", concept: "Checking a P&L", fromEpisode: 2, format: "spotError",
    prompt: `A colleague checked a book with premium ${ep02M(premium)}, commission 12% and other expenses 18% (${ep02M(other)}). Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Check each line with the figures before it.` };
}

const ep02InClaims = [["paid", "Claims already paid"], ["case", "Case reserves on open claims"], ["ibnr", "IBNR for claims not yet reported"], ["cat", "A hailstorm's damage to many cars"]];
const ep02NotClaims = [["commission", "Commission paid to sellers"], ["ri", "Premium paid to a reinsurer"], ["unearned", "Unearned premium at year end"], ["marketing", "Marketing costs"]];

/** Q9. What belongs in claims incurred? */
export function ep02Q09(rng) {
  const yes = rng.shuffle(ep02InClaims).slice(0, 3);
  const no = rng.shuffle(ep02NotClaims).slice(0, 2);
  return { id: "ep02-q09", concept: "What claims incurred contains", fromEpisode: 2, format: "multiSelect",
    prompt: "Which of these belong in this year's claims incurred? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "In claims incurred: paid claims, case reserves and IBNR, of every type, attritional, large or catastrophe." })),
      ...no.map(([id, text]) => ({ id, text, why: "Not claims incurred: it is a cost, a reinsurance item or premium, reported on its own line." }))]),
    answer: yes.map(([id]) => id),
    explain: "Claims incurred = paid + case reserves + IBNR, for every type of claim. Commission and running costs are expenses; reinsurance premium is what separates gross from net; unearned premium is premium not yet earned." };
}

/** Q10. Net result after a simple reinsurance cover. */
export function ep02Q10(rng) {
  const premium = rng.int(30, 70) * 100000;
  const ri = rng.int(5, 20) * 10000;
  const claims = ep02K(premium * rng.int(580, 650) / 1000);
  const back = rng.int(0, 15) * 10000;
  const costs = ep02R(premium * 0.3, 0);
  const answer = premium - ri - (claims - back) - costs;
  return { id: "ep02-q10", concept: "Gross and net results", fromEpisode: 2, format: "numeric",
    prompt: `Gross premium ${ep02M(premium)}, gross claims ${ep02M(claims)}, costs ${ep02M(costs)}. The book pays a reinsurer ${ep02M(ri)}, and the reinsurer pays ${ep02M(back)} of this year's large claims. What is the net underwriting result?`,
    answer, tolerance: 0.5,
    explain: `Net premium ${ep02M(premium)} − ${ep02M(ri)} = ${ep02M(premium - ri)}. Net claims ${ep02M(claims)} − ${ep02M(back)} = ${ep02M(claims - back)}. Net result ${ep02M(premium - ri)} − ${ep02M(claims - back)} − ${ep02M(costs)} = ${ep02M(answer)}. The cover cost ${ep02M(ri - back)} this year.` };
}

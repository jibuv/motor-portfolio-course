/**
 * questions_appetite.js — Episode 14 quiz, judgement: which cover answers a weather event,
 * reading a risk-appetite dashboard, ranking structures by net cost, checking a gross-to-net
 * table and judging an offer to raise the retention.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep14QM = (v) => formatThousands(v);

/** What a layer `limit xs retention` pays on one amount. */
function ep14QPay(amount, retention, limit) {
  return Math.min(Math.max(amount - retention, 0), limit);
}

/** Q6. A flood of small claims: which cover pays? */
export function ep14Q06(rng) {
  const cars = rng.int(15, 40) * 10;
  const avg = rng.pick([2000, 2500, 3000, 3500]);
  const total = cars * avg;
  const ret = rng.pick([200000, 250000, 300000]);
  const lim = rng.pick([300000, 400000, 500000]);
  const pays = ep14QPay(total, ret, lim);
  return { id: "ep14-q06", concept: "Per-claim and per-event cover", fromEpisode: 14, format: "choice",
    prompt: `A flood damages ${cars} cars at ${ep14QM(avg)} each (${ep14QM(total)} in all). The book has a per-claim layer of 1,000,000 xs 1,000,000 and an event cover of ${ep14QM(lim)} xs ${ep14QM(ret)}. Which cover pays, and how much?`,
    options: rng.shuffle([
      { id: "event", text: `The event cover alone: ${ep14QM(pays)}`, why: `Right: the event cover adds the flood's claims together; ${ep14QM(total)} − ${ep14QM(ret)} = ${ep14QM(total - ret)}${total - ret > lim ? `, capped at ${ep14QM(lim)}` : ""}.` },
      { id: "claim", text: "The per-claim layer: each car is a claim", why: `No: each claim is ${ep14QM(avg)}, far below the 1,000,000 retention.` },
      { id: "both", text: "Both covers, each paying its share", why: "No: the per-claim layer sees each car on its own and none reaches its retention." },
      { id: "none", text: "Neither: no single claim is large", why: "No: that is exactly what an event cover is for; it adds up all claims from one event." },
    ]),
    answer: "event",
    explain: `A per-claim layer tests each claim alone (${ep14QM(avg)} each: nothing). The event cover adds the event's claims: ${ep14QM(cars)} × ${ep14QM(avg)} = ${ep14QM(total)}; it pays ${ep14QM(pays)} and the book keeps ${ep14QM(total - pays)}.` };
}

/** Q7. Which risk-appetite limits are breached? */
export function ep14Q07(rng) {
  const tests = [
    { id: "region", limit: 25, value: rng.pick([21.4, 23.5, 27.8, 31.6]), text: "One region's share of policies (%)", short: "Region %" },
    { id: "claim", limit: 1500000, value: rng.pick([1200000, 1500000, 1800000, 2000000]), text: "Largest net cost of one claim", short: "One claim" },
    { id: "event", limit: 300000, value: rng.pick([250000, 280000, 350000, 500000]), text: "Net cost of the worst storm", short: "Worst storm" },
    { id: "roc", limit: 15, value: rng.pick([12.5, 18.2, 20.8, 23.4]), text: "Return on capital (%), minimum", short: "RoC % (min)" },
  ];
  const breached = (t) => (t.id === "roc" ? t.value < t.limit : t.value > t.limit);
  const show = (t, v) => (t.id === "claim" || t.id === "event" ? ep14QM(v) : formatFixed(v, 1));
  let answer = tests.filter(breached).map((t) => t.id);
  if (answer.length === 0) { tests[0].value = 31.6; answer = ["region"]; }
  return { id: "ep14-q07", concept: "Reading risk-appetite limits", fromEpisode: 14, format: "multiSelect",
    prompt: "The quarterly risk report is shown. Which limits are breached? Select all that apply.",
    picture: { kind: "table", title: "Risk appetite: limit and actual", header: ["Measure", "Limit", "Actual"],
      rows: tests.map((t) => [t.short, show(t, t.limit), show(t, t.value)]) },
    options: tests.map((t) => ({ id: t.id, text: t.text,
      why: breached(t) ? `Breached: ${show(t, t.value)} against a limit of ${show(t, t.limit)}.` : `Within: ${show(t, t.value)} against a limit of ${show(t, t.limit)}${t.value === t.limit ? " (at the limit is still within)" : ""}.` })),
    answer,
    explain: `Compare each actual with its limit; return on capital is a minimum, the others are maximums. Breached: ${tests.filter(breached).map((t) => t.text.toLowerCase()).join("; ")}.` };
}

/** Q8. Rank three structures by what one claim costs the book net. */
export function ep14Q08(rng) {
  const structures = [
    { id: "a", ret: 1000000, lim: 1000000 }, { id: "b", ret: 1000000, lim: 2000000 },
    { id: "c", ret: 500000, lim: 1000000 }, { id: "d", ret: 1500000, lim: 1500000 },
  ];
  let picks;
  let claim;
  let nets;
  do {
    picks = rng.shuffle(structures).slice(0, 3);
    claim = rng.int(18, 32) * 100000;
    nets = picks.map((s) => claim - ep14QPay(claim, s.ret, s.lim));
  } while (new Set(nets).size < 3);
  const mil = (v) => `${formatFixed(v / 1e6, v % 1e6 === 0 ? 0 : 1)}m`;
  const rows = picks.map((s, i) => ({ ...s, net: nets[i], text: `Layer ${mil(s.lim)} xs ${mil(s.ret)}` }));
  const sorted = [...rows].sort((p, q) => p.net - q.net);
  return { id: "ep14-q08", concept: "Comparing reinsurance structures", fromEpisode: 14, format: "order",
    prompt: `A claim of ${ep14QM(claim)} arrives (m = million). Order the structures from the lowest net cost to the book to the highest.`,
    items: rows.map((r) => ({ id: r.id, text: r.text })), answer: sorted.map((r) => r.id),
    explain: sorted.map((r) => `${r.text}: recovery ${ep14QM(claim - r.net)}, net ${ep14QM(r.net)}`).join("; ") + "." };
}

/** Q9. Spot the wrong line in a gross-to-net table under a quota share. */
export function ep14Q09(rng) {
  const premium = rng.int(30, 60) * 100000;
  const claims = rng.int(Math.round(premium * 0.0055), Math.round(premium * 0.0063)) * 100;
  const share = rng.pick([0.2, 0.3, 0.4]);
  const pct = formatFixed(share * 100, 0);
  const cp = Math.round(premium * share);
  const cc = Math.round(claims * share);
  const wrong = rng.pick(["prem", "claims", "net"]);
  const np = premium - cp;
  const nc = claims - cc;
  const lines = [
    { id: "prem", text: `Ceded premium = ${pct}% × ${ep14QM(premium)} = ${ep14QM(wrong === "prem" ? cp + 100000 : cp)}` },
    { id: "claims", text: `Ceded claims = ${pct}% × ${ep14QM(claims)} = ${ep14QM(wrong === "claims" ? Math.round(claims * (1 - share)) : cc)}` },
    { id: "net", text: `Net premium − net claims = ${ep14QM(np)} − ${ep14QM(nc)} = ${ep14QM(wrong === "net" ? np - nc + 50000 : np - nc)}` },
  ];
  const fix = { prem: `${pct}% × ${ep14QM(premium)} = ${ep14QM(cp)}`, claims: `${pct}% × ${ep14QM(claims)} = ${ep14QM(cc)}`, net: `${ep14QM(np)} − ${ep14QM(nc)} = ${ep14QM(np - nc)}` }[wrong];
  return { id: "ep14-q09", concept: "Checking a gross-to-net table", fromEpisode: 14, format: "spotError",
    prompt: `A colleague worked out a ${pct}% quota share on premium ${ep14QM(premium)} and claims ${ep14QM(claims)}. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Under a quota share every line shrinks by the same ${pct}%.` };
}

/** Q10. An offer to raise the retention: what must you check first? */
export function ep14Q10(rng) {
  const saving = rng.int(3, 8) * 10000;
  const kept = saving - rng.int(1, 2) * 10000;
  return { id: "ep14-q10", concept: "Judging a higher retention", fromEpisode: 14, format: "choice",
    prompt: `Raising the retention saves ${ep14QM(saving)} of reinsurance premium; expected recoveries fall by ${ep14QM(kept)}. Before you accept, what matters most that you do not yet know?`,
    options: rng.shuffle([
      { id: "bad", text: "What a large claim would cost net, against the appetite limits and capital", why: "Right: the average gain is small; the decision turns on the bad year." },
      { id: "avg", text: "Nothing: the average year is better, so accept", why: `Not enough: ${ep14QM(saving)} − ${ep14QM(kept)} = ${ep14QM(saving - kept)} on average says nothing about a bad year.` },
      { id: "last", text: "Whether the price is lower than last year's", why: "Last year's price does not tell you how much more risk you would keep." },
      { id: "rival", text: "Whether rivals chose the same retention", why: "Rivals have different books, capital and appetites." },
    ]),
    answer: "bad",
    explain: `On average the book gains ${ep14QM(saving)} − ${ep14QM(kept)} = ${ep14QM(saving - kept)} a year. The real question is the bad year: how much more of a large claim the book keeps, whether that breaks the one-claim limit, and whether there is capital to absorb it.` };
}

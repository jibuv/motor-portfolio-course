/**
 * questions_partners.js — Episode 10 quiz, partners: break-even commission, ranking partners by
 * result, a commission-for-volume ask, profit-share terms, a scorecard line that does not add
 * up, and audit findings. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep10Rp(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep10Mp = (v) => formatThousands(v);
const ep10Np = (v, p) => formatFixed(v, p);

/** Q5. Break-even commission (picture: table). */
export function ep10Q05(rng) {
  const lr = rng.int(55, 70);
  const other = rng.int(16, 20);
  const now = rng.int(10, 100 - lr - other - 2);
  const answer = 100 - lr - other;
  return { id: "ep10-q05", concept: "Break-even commission", fromEpisode: 10, format: "numeric",
    prompt: "A partner's business has the figures shown. At what commission rate, as a percentage of premium, does it just break even?",
    picture: { kind: "table", title: "The partner's business", header: ["Item", "% of premium"], rows: [["Loss ratio", `${lr}%`], ["Other costs", `${other}%`], ["Commission now", `${now}%`]] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Break-even commission = 100 − loss ratio − other costs = 100 − ${lr} − ${other} = ${answer}%. Today's ${now}% leaves ${answer - now} points of margin.` };
}

/** A partner's result in money. */
function ep10Result(premium, lr, comm, other) {
  return ep10Rp(premium * (100 - lr - comm - other) / 100, 0);
}

/** Q6. Order three partners by result. */
export function ep10Q06(rng) {
  for (;;) {
    const other = 18;
    const ps = ["A", "B", "C"].map((n) => ({ id: n.toLowerCase(), n, premium: rng.int(6, 30) * 50000, lr: rng.int(54, 72), comm: rng.int(10, 18) }));
    const res = ps.map((p) => ({ ...p, result: ep10Result(p.premium, p.lr, p.comm, other) }));
    if (new Set(res.map((r) => r.result)).size < 3) continue;
    const sorted = [...res].sort((a, b) => b.result - a.result);
    return { id: "ep10-q06", concept: "Ranking partners by result", fromEpisode: 10, format: "order",
      prompt: "Order these partners from the best result for the book to the worst. Other costs are 18% of premium for each.",
      items: rng.shuffle(res.map((r) => ({ id: r.id, text: `Partner ${r.n}: premium ${ep10Mp(r.premium)}, loss ratio ${r.lr}%, commission ${r.comm}%` }))),
      answer: sorted.map((r) => r.id),
      explain: sorted.map((r) => `Partner ${r.n}: ${ep10Mp(r.premium)} × (100 − ${r.lr} − ${r.comm} − ${other})% = ${ep10Mp(r.result)}`).join("; ") + ". The largest premium is not always the best result." };
  }
}

/** Q7. More commission for more volume: does the result rise? (picture: table) */
export function ep10Q07(rng) {
  for (;;) {
    const premium = rng.int(8, 30) * 50000;
    const lr = rng.int(58, 66);
    const comm = rng.int(12, 16);
    const k = rng.int(1, 4);
    const v = rng.pick([10, 20, 30, 40]);
    const margin = 100 - lr - comm - 18;
    if (margin - k <= 0) continue;
    const before = ep10Result(premium, lr, comm, 18);
    const after = ep10Result(premium * (100 + v) / 100, lr, comm + k, 18);
    if (Math.abs(after - before) < premium * 0.004) continue;
    const better = after > before;
    const line = `Result ${ep10Mp(before)} becomes ${ep10Mp(after)}.`;
    return { id: "ep10-q07", concept: "Commission for volume", fromEpisode: 10, format: "choice",
      prompt: `A partner asks for ${k} more points of commission, on all its business, in return for ${v}% more premium. Same loss ratio, other costs 18%. What do you answer?`,
      picture: { kind: "table", title: "The partner today", header: ["Item", "Figure"], rows: [["Premium", ep10Mp(premium)], ["Loss ratio", `${lr}%`], ["Commission", `${comm}%`], ["Other costs", "18%"]] },
      options: rng.shuffle([
        { id: "accept", text: "Accept the ask", why: better ? `Right: the extra volume more than pays for the extra commission. ${line}` : `No: the extra commission applies to all the premium, and the volume does not pay for it. ${line}` },
        { id: "refuse", text: "Refuse the ask as made", why: better ? `No: the result rises. ${line}` : `Right: the result falls. ${line}` },
        { id: "same", text: "It makes no difference: volume and commission cancel out", why: `No: work it through. ${line}` }]),
      answer: better ? "accept" : "refuse",
      explain: `Today: ${ep10Mp(premium)} × (100 − ${lr} − ${comm} − 18)% = ${ep10Mp(before)}. After: premium ${ep10Mp(premium * (100 + v) / 100)} × (100 − ${lr} − ${comm + k} − 18)% = ${ep10Mp(after)}. ${better ? "The result rises, so accept." : "The result falls, so refuse as made and offer what the volume can pay."}` };
  }
}

const ep10Terms = [["bonus", "A bonus of a share of the premium written", "It pays for volume whatever the claims are."],
  ["tier", "Commission that rises with the number of policies sold", "It pays for volume, not for profit."],
  ["paid", "A share of profit counting only the claims paid so far", "Unpaid claims are left out, which rewards slow or reluctant settlement."]];
const ep10GoodTerms = [["incurred", "A share of profit counting every claim, settled up later", "It rewards the real result."],
  ["clawback", "A profit share with money taken back if later claims are worse", "It keeps the partner tied to the final result."],
  ["capped", "A share of profit, capped, on all claims incurred", "It rewards profit, and the cap limits a lucky year."]];

/** Q8. Which profit-share terms reward the wrong behaviour? */
export function ep10Q08(rng) {
  const bad = rng.shuffle(ep10Terms).slice(0, rng.pick([2, 3]));
  const good = rng.shuffle(ep10GoodTerms).slice(0, 4 - Math.min(bad.length, 2));
  return { id: "ep10-q08", concept: "Profit share rewarding the wrong thing", fromEpisode: 10, format: "multiSelect",
    prompt: "Which of these terms reward the wrong behaviour? Select all that apply.",
    options: rng.shuffle([...bad.map(([id, text, why]) => ({ id, text, why: `Rewards the wrong thing: ${why}` })),
      ...good.map(([id, text, why]) => ({ id, text, why: `Sound: ${why}` }))]),
    answer: bad.map(([id]) => id),
    explain: "A term rewards whatever it measures. Premium and volume terms pay for selling, whether or not the business is profitable. Counting only paid claims pays the partner for delay. Profit on every claim incurred, settled up later, pays for the real result." };
}

/** Q9. Spot the wrong line in a partner's scorecard arithmetic. */
export function ep10Q09(rng) {
  const pol = rng.int(8, 40) * 100;
  const avg = rng.int(40, 60) * 10;
  const lr = rng.int(56, 70);
  const comm = rng.int(10, 16);
  const premium = pol * avg;
  const cr = lr + comm + 18;
  const res = ep10Rp(premium * (100 - cr) / 100, 0);
  const be = 100 - lr - 18;
  const wrong = rng.pick(["premium", "cr", "result", "be"]);
  const bump = { premium: premium + pol * 10, cr: cr + 2, result: res - ep10Rp(premium / 100, 0), be: be - 2 };
  const pick = (id, v) => (id === wrong ? bump[id] : v);
  const lines = [
    { id: "premium", text: `Premium = ${ep10Mp(pol)} × ${avg} = ${ep10Mp(pick("premium", premium))}` },
    { id: "cr", text: `Combined ratio = ${lr} + ${comm} + 18 = ${pick("cr", cr)}` },
    { id: "result", text: `Result = ${ep10Mp(premium)} × (100 − ${cr}) ÷ 100 = ${ep10Mp(pick("result", res))}` },
    { id: "be", text: `Break-even commission = 100 − ${lr} − 18 = ${pick("be", be)}` }];
  const fix = { premium: `${ep10Mp(pol)} × ${avg} = ${ep10Mp(premium)}`, cr: `${lr} + ${comm} + 18 = ${cr}`, result: `${ep10Mp(premium)} × ${100 - cr}% = ${ep10Mp(res)}`, be: `100 − ${lr} − 18 = ${be}` }[wrong];
  return { id: "ep10-q09", concept: "A scorecard that adds up", fromEpisode: 10, format: "spotError",
    prompt: `A partner has ${ep10Mp(pol)} policies at an average premium of ${avg}, a loss ratio of ${lr}%, commission of ${comm}% and other costs of 18%. One line of its scorecard arithmetic is wrong. Which?`,
    lines, answer: wrong,
    explain: `The wrong line should read ${fix}. Check each step from the figures above it.` };
}

/** Q10. What to do with an audit finding (picture: table). */
export function ep10Q10(rng) {
  const sample = rng.pick([40, 50, 60]);
  const outside = rng.pick([1, 2, 8, 10, 12]);
  const limit = 5;
  const pct = ep10Rp(outside / sample * 100, 1);
  const over = pct > limit;
  return { id: "ep10-q10", concept: "Acting on an audit of delegated authority", fromEpisode: 10, format: "choice",
    prompt: "A partner prices and sells under delegated authority. This audit has just come in. What is the right response?",
    picture: { kind: "table", title: "File audit", header: ["Item", "Figure"], rows: [["Files checked", String(sample)], ["Files outside authority", String(outside)], ["Agreed limit", `${limit}% of files`]] },
    options: rng.shuffle([
      { id: "act", text: "Require a fix: tighter limits and a repeat audit", why: over ? "Right: the breaches are above the agreed limit, so the findings must be acted on and checked again." : "No: the result is within the agreed limit, so a formal fix is more than it needs." },
      { id: "note", text: "Record it and keep to the usual audits", why: over ? "No: the breaches are above the agreed limit and will repeat on new business." : "Right: within the agreed limit, record the result and keep checking." },
      { id: "cancel", text: "Cancel the agreement at once", why: "No: ending the deal is the last step, after a fix has failed." },
      { id: "ignore", text: "Take no action because the partner's volume is high", why: "No: volume says nothing about whether the limits are kept." }]),
    answer: over ? "act" : "note",
    explain: `${outside} ÷ ${sample} = ${ep10Np(outside / sample * 100, 1)}% of files outside authority, against an agreed limit of ${limit}%. ${over ? "Above the limit: act, then audit again." : "Within the limit: note it and keep auditing."} Cancelling is for a fix that fails; volume is never a reason to ignore a breach.` };
}

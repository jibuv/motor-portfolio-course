/**
 * questions_layers.js — Episode 14 quiz, the arithmetic of reinsurance and capital: a layer's
 * recovery, the net cost of a claim above the layer, several claims through one layer, a quota
 * share's net result and return on capital. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep14M = (v) => formatThousands(v);

/** School rounding to `places` decimals (matches the course bible). */
function ep14Round(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}

/** What a layer `limit xs retention` pays on one claim. */
function ep14QLayer(claim, retention, limit) {
  return Math.min(Math.max(claim - retention, 0), limit);
}

/** Q1. The recovery from one excess-of-loss layer. */
export function ep14Q01(rng) {
  const retention = rng.pick([500000, 750000, 1000000]);
  const limit = rng.pick([500000, 1000000, 1500000]);
  const claim = retention + rng.int(1, Math.round((limit * 1.4) / 50000)) * 50000;
  const answer = ep14QLayer(claim, retention, limit);
  return { id: "ep14-q01", concept: "A layer's recovery on one claim", fromEpisode: 14, format: "numeric",
    prompt: `A layer of ${ep14M(limit)} xs ${ep14M(retention)} protects the book. A claim costs ${ep14M(claim)}. How much does the reinsurer pay?`,
    answer, tolerance: 0.5,
    explain: `The layer pays the part above ${ep14M(retention)}, up to ${ep14M(limit)}: ${ep14M(claim)} − ${ep14M(retention)} = ${ep14M(claim - retention)}${claim - retention > limit ? `, capped at the limit, so ${ep14M(answer)}` : `, within the limit, so ${ep14M(answer)}`}.` };
}

/** Q2. The net cost of a claim that goes through the top of the layer. */
export function ep14Q02(rng) {
  const retention = rng.pick([500000, 1000000]);
  const limit = rng.pick([1000000, 1500000]);
  const claim = retention + limit + rng.int(2, 12) * 100000;
  const recovery = ep14QLayer(claim, retention, limit);
  const answer = claim - recovery;
  return { id: "ep14-q02", concept: "Net cost of a claim above the layer", fromEpisode: 14, format: "numeric",
    prompt: `A bodily-injury claim of ${ep14M(claim)} hits the protection shown. What does it cost the book net of reinsurance?`,
    picture: { kind: "table", title: "The protection", header: ["Slice of each claim", "Who pays"],
      rows: [[`0 to ${ep14M(retention)}`, "the book (retention)"], [`${ep14M(retention)} to ${ep14M(retention + limit)}`, "the reinsurer"], [`above ${ep14M(retention + limit)}`, "nobody covers it"]] },
    answer, tolerance: 0.5,
    explain: `Recovery: the full layer, ${ep14M(limit)}. Net cost ${ep14M(claim)} − ${ep14M(limit)} = ${ep14M(answer)}: the ${ep14M(retention)} retention plus the ${ep14M(claim - retention - limit)} above the layer, which comes back to the book.` };
}

/** Q3. Several claims through one layer: fill each recovery. */
export function ep14Q03(rng) {
  const retention = 1000000;
  const limit = 1000000;
  const claims = [rng.int(2, 9) * 100000, rng.int(11, 19) * 100000, rng.int(21, 30) * 100000];
  const rows = rng.shuffle(claims.map((claim, i) => ({ id: `c${i}`, claim, rec: ep14QLayer(claim, retention, limit) })));
  return { id: "ep14-q03", concept: "Recoveries claim by claim", fromEpisode: 14, format: "table",
    prompt: `The layer is ${ep14M(limit)} xs ${ep14M(retention)}. Fill in the reinsurer's recovery on each claim.`,
    rows: rows.map((r) => ({ id: r.id, label: `Claim of ${ep14M(r.claim)}`, value: null })),
    answer: Object.fromEntries(rows.map((r) => [r.id, r.rec])), tolerance: 0.5,
    explain: rows.map((r) => `${ep14M(r.claim)}: ${r.claim <= retention ? "below the retention, so 0" : r.claim - retention > limit ? `${ep14M(r.claim - retention)} above the retention, capped at ${ep14M(limit)}` : `${ep14M(r.claim)} − ${ep14M(retention)} = ${ep14M(r.rec)}`}.`).join(" ") + " Each claim is tested on its own." };
}

/** Q4. A quota share's net result. */
export function ep14Q04(rng) {
  const premium = rng.int(20, 80) * 100000;
  const lr = rng.pick([0.55, 0.58, 0.6, 0.62]);
  const share = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
  const claims = ep14Round(premium * lr, 0);
  const costs = ep14Round(premium * 0.3, 0);
  const gross = premium - claims - costs;
  const answer = ep14Round(gross * (1 - share), 0);
  return { id: "ep14-q04", concept: "Gross-to-net under a quota share", fromEpisode: 14, format: "numeric",
    prompt: `A book has premium ${ep14M(premium)}, claims ${ep14M(claims)} and costs ${ep14M(costs)}. It cedes ${formatFixed(share * 100, 0)}% quota share, and the reinsurer pays a commission of 30% of the premium it receives. What is the net result?`,
    answer, tolerance: 0.5,
    explain: `Gross result ${ep14M(premium)} − ${ep14M(claims)} − ${ep14M(costs)} = ${ep14M(gross)}. With a commission equal to the 30% cost ratio, premium, claims and costs all shrink by ${formatFixed(share * 100, 0)}%, so the net result is ${formatFixed((1 - share) * 100, 0)}% of ${ep14M(gross)} = ${ep14M(answer)}.` };
}

/** Q5. Return on capital, with capital per 100 of premium by segment. */
export function ep14Q05(rng) {
  const young = { prem: rng.int(8, 20) * 100000, per: rng.pick([50, 60, 70]) };
  const rest = { prem: rng.int(30, 50) * 100000, per: rng.pick([30, 35, 40]) };
  const result = rng.int(30, 60) * 10000;
  const capital = (young.prem * young.per) / 100 + (rest.prem * rest.per) / 100;
  const answer = ep14Round((result / capital) * 100, 1);
  return { id: "ep14-q05", concept: "Return on capital", fromEpisode: 14, format: "numeric",
    prompt: `The book's result is ${ep14M(result)}, before tax and investment income. Using the capital rule in the table, what is its return on capital (%), to one decimal?`,
    picture: { kind: "table", title: "Capital rule", header: ["Segment", "Premium", "Capital per 100"],
      rows: [["Young drivers", ep14M(young.prem), String(young.per)], ["All others", ep14M(rest.prem), String(rest.per)]] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Capital ${ep14M(young.prem)} × ${young.per} ÷ 100 + ${ep14M(rest.prem)} × ${rest.per} ÷ 100 = ${ep14M(young.prem * young.per / 100)} + ${ep14M(rest.prem * rest.per / 100)} = ${ep14M(capital)}. Return on capital ${ep14M(result)} ÷ ${ep14M(capital)} = ${formatFixed(answer, 1)}%.` };
}

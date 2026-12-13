/**
 * questions_numbers.js — Episode 16 quiz, the arithmetic of the tickets: a pay-as-you-drive price,
 * the return on extra capital, the rate gap, noise in standard deviations, partner value by
 * retention and an unreviewed rule's drifting loss ratio. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep16QM = (v) => formatThousands(v);

/** School rounding to `places` decimals (matches the course bible). */
function ep16Round(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}

/** Q1. A pay-as-you-drive price. */
export function ep16Q01(rng) {
  const fixed = rng.pick([400, 450, 500, 550, 600, 650]);
  const perKm = rng.pick([0.04, 0.05, 0.06, 0.07, 0.08]);
  const km = rng.int(6, 16) * 1000;
  const answer = ep16Round(fixed + perKm * km, 2);
  return { id: "ep16-q01", concept: "A pay-as-you-drive price", fromEpisode: 16, format: "numeric",
    prompt: `A pay-as-you-drive policy charges a fixed ${ep16QM(fixed)} plus ${formatFixed(perKm, 2)} per kilometre. What does a driver pay for ${ep16QM(km)} km a year? (Illustration)`,
    answer, tolerance: 0.5,
    explain: `Distance part: ${formatFixed(perKm, 2)} × ${ep16QM(km)} = ${ep16QM(ep16Round(perKm * km, 2))}. Price = ${ep16QM(fixed)} + ${ep16QM(ep16Round(perKm * km, 2))} = ${ep16QM(answer)}.` };
}

/** Q2. Return on the capital that growth needs. */
export function ep16Q02(rng) {
  const n = rng.int(2, 8) * 100;
  const premium = rng.pick([1000, 1100, 1200, 1300, 1400]);
  const lr = rng.int(60, 68);
  const claims = (premium * lr) / 100;
  const costs = ep16Round(premium * 0.3, 0);
  const each = premium - claims - costs;
  const capital = rng.int(2, 6) * 100000;
  const answer = ep16Round(((n * each) / capital) * 100, 1);
  return { id: "ep16-q02", concept: "Return on the capital growth needs", fromEpisode: 16, format: "numeric",
    prompt: "Growth adds policies in one segment. Running costs are 30% of premium. What return on the extra capital do the new policies earn (%), to one decimal?",
    picture: { kind: "table", title: "The growth", header: ["Item", "Figure"], rows: [["New policies", ep16QM(n)], ["Premium each", ep16QM(premium)], ["Claims each", ep16QM(claims)], ["Extra capital", ep16QM(capital)]] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Each policy leaves ${ep16QM(premium)} − ${ep16QM(claims)} − ${ep16QM(costs)} = ${ep16QM(each)}. For ${ep16QM(n)} policies: ${ep16QM(n * each)}. Return = ${ep16QM(n * each)} ÷ ${ep16QM(capital)} = ${formatFixed(answer, 1)}%. Compare it with the book's own return before calling the growth good.` };
}

/** Q4. The rate gap: claims inflation against a rate change. */
export function ep16Q04(rng) {
  const rate = rng.int(4, 9);
  const infl = rate + rng.int(1, 6);
  const factor = ep16Round((1 + infl / 100) / (1 + rate / 100), 4);
  const answer = ep16Round((factor - 1) * 100, 2);
  return { id: "ep16-q04", concept: "The rate gap", fromEpisode: 16, format: "numeric",
    prompt: `A rate change of ${rate}% is taken while claims inflation runs at ${infl}%. How large is the gap (%), to two decimals?`,
    picture: { kind: "bars", title: "Per year", rows: [{ label: "Rate change", value: rate, text: `${rate}%`, tone: "premium" }, { label: "Claims inflation", value: infl, text: `${infl}%`, tone: "claims" }] },
    answer, tolerance: 0.02, unit: "%",
    explain: `Gap = claims inflation factor ÷ rate factor = ${formatFixed(1 + infl / 100, 2)} ÷ ${formatFixed(1 + rate / 100, 2)} = ${formatFixed(factor, 4)}, so ${formatFixed(answer, 2)}%. Do not subtract ${rate} from ${infl}: the factors compound.` };
}

/** Q5. How many standard deviations a noisy month is. */
export function ep16Q05(rng) {
  const sd = rng.pick([3, 4, 5, 6]);
  const expected = sd * sd;
  const observed = expected + rng.int(6, 17);
  const answer = ep16Round((observed - expected) / sd, 2);
  return { id: "ep16-q05", concept: "Acting on noise", fromEpisode: 16, format: "numeric",
    prompt: `A month shows ${observed} claims where ${expected} are expected, so the standard deviation is ${sd}. How many standard deviations above expected is it, to two decimals?`,
    answer, tolerance: 0.02, unit: "sd",
    explain: `(${observed} − ${expected}) ÷ ${sd} = ${formatFixed(answer, 2)} sd. ${answer <= 2 ? "That is inside the 2 sd band: normal wobble, no action." : "That is just outside the band: look at it, but one month alone is not a reason to reprice."}` };
}

/** Q8. Fill a partner-value table by retention. */
export function ep16Q08(rng) {
  const margin = rng.pick([60, 90, 120]);
  const fee = rng.pick([60, 80, 100]);
  const levels = rng.shuffle([60, 70, 75, 80, 85]).slice(0, 3).sort((a, b) => a - b);
  const rows = levels.map((r) => ({ id: `r${r}`, r, value: ep16Round(margin / (1 - r / 100) - fee, 0) }));
  return { id: "ep16-q08", concept: "Partner value by retention", fromEpisode: 16, format: "table",
    prompt: `A partner is paid ${ep16QM(fee)} a sale. A customer earns ${ep16QM(margin)} a year in margin. Fill in each customer's value: margin ÷ (1 − retention) − fee.`,
    rows: rows.map((r) => ({ id: r.id, label: `Retention ${r.r}%`, value: null })),
    answer: Object.fromEntries(rows.map((r) => [r.id, r.value])), tolerance: 0.5,
    explain: rows.map((r) => `${r.r}%: ${ep16QM(margin)} ÷ ${formatFixed(1 - r.r / 100, 2)} − ${ep16QM(fee)} = ${ep16QM(r.value)}.`).join(" ") + " A fee per sale pays the same whatever retention turns out to be." };
}

/** Q10. An unreviewed rule's loss ratio after some years. */
export function ep16Q10(rng) {
  const loading = rng.pick([10, 15, 20]);
  const claims0 = rng.int(74, 84);
  const infl = rng.pick([8, 10, 12]);
  const price = 100 + loading;
  const y1 = ep16Round(claims0 * (1 + infl / 100), 1);
  const y2 = ep16Round(y1 * (1 + infl / 100), 1);
  const answer = ep16Round((y2 / price) * 100, 1);
  return { id: "ep16-q10", concept: "An out-of-date rule", fromEpisode: 16, format: "numeric",
    prompt: `A rule loads a group's price by ${loading}%. When set, the group's claims were ${claims0} per 100 of base premium. Claims inflate ${infl}% a year and the price never changes. What is the loss ratio after two years (%), to one decimal?`,
    picture: { kind: "bars", title: "When the rule was set", rows: [{ label: "Price with loading", value: price, text: ep16QM(price), tone: "premium" }, { label: "Claims", value: claims0, text: ep16QM(claims0), tone: "claims" }], max: 130 },
    answer, tolerance: 0.1, unit: "%",
    explain: `Claims: ${ep16QM(claims0)} × ${formatFixed(1 + infl / 100, 2)} = ${formatFixed(y1, 1)}, then × ${formatFixed(1 + infl / 100, 2)} = ${formatFixed(y2, 1)}. Loss ratio = ${formatFixed(y2, 1)} ÷ ${ep16QM(price)} = ${formatFixed(answer, 1)}%, against ${formatFixed(ep16Round((claims0 / price) * 100, 1), 1)}% when set. Rules need review dates.` };
}

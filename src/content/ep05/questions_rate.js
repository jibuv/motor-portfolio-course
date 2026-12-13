/**
 * questions_rate.js — Episode 5 quiz, judging rate: is the book adequately priced (read a
 * board), earning-through in order, what moves average premium without being rate, an
 * implementation check, and a renewal price under a dated rule.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep05RateR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep05RateF = (v, p) => formatFixed(v, p);

/** Q6. Premium is up: is the book adequately priced? Judge earned rate against inflation. */
export function ep05Q06(rng) {
  const adequate = rng.next() < 0.5;
  const infl = rng.int(6, 10);
  let written; let earned; let mix;
  if (adequate) {
    earned = infl + rng.int(0, 2);
    written = earned;
    mix = -rng.int(3, 6);
  } else {
    written = rng.pick([6, 8, 10]);
    earned = written / 2;
    mix = rng.int(4, 7);
  }
  const prem = ep05RateR(((1 + written / 100) * (1 + mix / 100) - 1) * 100, 2);
  const answer = adequate ? "rate" : "no";
  const sign = (v) => { const p = Number.isInteger(v) ? 0 : 2; return v >= 0 ? `+${ep05RateF(v, p)}%` : `${ep05RateF(v, p)}%`; };
  return { id: "ep05-q06", concept: "Judging rate adequacy", fromEpisode: 5, format: "choice",
    prompt: `Average premium changed ${sign(prem)}. Using the board, is the book adequately priced?`,
    picture: { kind: "table", title: "This year", header: ["Measure", "Change"], rows: [["Average premium", sign(prem)], ["Mix", sign(mix)], ["Rate written", sign(written)], ["Rate earned this year", sign(earned)], ["Claims inflation", sign(infl)]] },
    options: rng.shuffle([
      { id: "prem", text: "Judge by average premium against claims inflation", why: "Average premium carries mix, which brings its own claims. Only earned rate buys margin against inflation." },
      { id: "no", text: "No: earned rate is below claims inflation", why: adequate ? `Not here: earned rate ${earned}% is at least claims inflation ${infl}%.` : `Right: ${ep05RateF(earned, 0)}% earned against ${infl}% inflation, so the loss ratio rises.` },
      { id: "rate", text: "Yes: earned rate keeps pace with claims inflation", why: adequate ? `Right: ${earned}% earned against ${infl}% inflation holds the loss ratio, whatever mix did to premium.` : `Not here: only ${ep05RateF(earned, 0)}% is earned against ${infl}% inflation.` },
    ]),
    answer,
    explain: `Compare earned rate with claims inflation: ${ep05RateF(earned, 0)}% against ${infl}%. ${adequate ? "The rate keeps pace" : "The rate falls short"}. Average premium (${sign(prem)}) also moves with mix (${sign(mix)}), which brings its own claims, so it cannot judge adequacy.` };
}

/** Q7. Earning-through, in time order. */
export function ep05Q07(rng) {
  const rate = rng.pick([5, 6, 8, 10]);
  const items = [
    ["live", `New rates go live: the written rate is ${rate}% from that day`],
    ["half", `End of year 1: the year's earned rate is about ${ep05RateF(rate / 2, 1)}%`],
    ["full", `During year 2: the earned rate reaches ${rate}%`],
    ["more", "Claims keep inflating: the next rate change is needed"],
  ];
  let shown = rng.shuffle(items);
  while (shown.every((item, i) => item[0] === items[i][0])) shown = rng.shuffle(items);
  return { id: "ep05-q07", concept: "Earning-through", fromEpisode: 5, format: "order",
    prompt: `A ${rate}% rate change is written evenly on annual policies from 1 January. Put these in time order, earliest first.`,
    items: shown.map(([id, text]) => ({ id, text })), answer: items.map(([id]) => id),
    explain: `The written rate moves at once; earned premium catches up over two years: about half (${ep05RateF(rate / 2, 1)}%) in year 1, the full ${rate}% in year 2. Meanwhile claims inflation goes on, so rate must be taken again.` };
}

const ep05NotRate = [
  ["mix", "More young drivers join the book"],
  ["excess", "Customers choose a higher excess"],
  ["partyear", "More policies are bought for part of a year"],
  ["cars", "Customers switch to dearer cars"],
];
const ep05IsRate = [
  ["all", "Every price for the same cover rises 5%"],
  ["base", "The base rate is raised for every segment"],
  ["young", "Young drivers' prices rise 4%, same cover"],
];

/** Q8. Which of these move average premium without being rate? */
export function ep05Q08(rng) {
  const yes = rng.shuffle(ep05NotRate).slice(0, 3);
  const no = rng.shuffle(ep05IsRate).slice(0, 2);
  return { id: "ep05-q08", concept: "Rate change against premium change", fromEpisode: 5, format: "multiSelect",
    prompt: "Which of these move average premium without being a rate change? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "Not rate: mix, risk change or exposure. The like-for-like price is unchanged." })),
      ...no.map(([id, text]) => ({ id, text, why: "This is rate: the same customer and cover pay a different price." }))]),
    answer: yes.map(([id]) => id),
    explain: "Rate is like-for-like: the same customer, car and cover priced on new rates against old. Mix (the shares of segments), risk change (cars, cover, excess) and exposure (part-year policies) move average premium without being rate." };
}

/** Q9. Implementation check: achieved = intended × share of premium that got the change. */
export function ep05Q09(rng) {
  const names = [["young", "Young drivers"], ["mature", "Mature drivers"], ["families", "Families"], ["prestige", "Prestige cars"]];
  const shares = [rng.int(150, 300) / 10, rng.int(280, 400) / 10, rng.int(250, 350) / 10];
  shares.push(ep05RateR(100 - shares[0] - shares[1] - shares[2], 1));
  const rate = rng.pick([5, 6, 7, 8, 9, 10]);
  const missed = rng.int(0, 3);
  const answer = ep05RateR((rate * (100 - shares[missed])) / 100, 2);
  return { id: "ep05-q09", concept: "Intended against achieved rate", fromEpisode: 5, format: "numeric",
    prompt: `A ${rate}% rate change was meant for every segment, but ${names[missed][1].toLowerCase()} never got it. Using the shares of premium, what rate did the book achieve, in %, to two decimals?`,
    picture: { kind: "bars", title: "Share of premium", rows: names.map(([tone, label], i) => ({ label, value: shares[i], text: `${ep05RateF(shares[i], 1)}%`, tone })) },
    answer, tolerance: 0.011, unit: "%",
    explain: `The achieved rate is the premium-weighted average: ${rate}% on ${ep05RateF(100 - shares[missed], 1)}% of premium and 0% on ${ep05RateF(shares[missed], 1)}%. ${rate}% × ${ep05RateF(100 - shares[missed], 1)}% = ${ep05RateF(answer, 2)}%. A gap like this is a rating error to fix at once.` };
}

/** Q10. A renewal price under the UK's 2022 rule (dated example). */
export function ep05Q10(rng) {
  const nb = rng.int(45, 90) * 10;
  const renew = nb + rng.int(4, 12) * 10;
  const last = nb - rng.int(2, 6) * 10;
  return { id: "ep05-q10", concept: "Renewal pricing under a dated rule", fromEpisode: 5, format: "choice",
    prompt: "Dated example, UK, 2022. Using the table, what is the most this customer's renewal price can be under that rule?",
    picture: { kind: "table", title: "One renewing customer", header: ["Price", "Amount"], rows: [["Paid last year", formatThousands(last)], ["Renewal on the new rates", formatThousands(renew)], ["Same cover as a new customer", formatThousands(nb)]] },
    options: rng.shuffle([
      { id: "nb", text: formatThousands(nb), why: "Right: the renewal price may not exceed the equivalent new-business price." },
      { id: "renew", text: formatThousands(renew), why: `No: ${formatThousands(renew)} is above the equivalent new-business price of ${formatThousands(nb)}.` },
      { id: "last", text: formatThousands(last), why: "No: the rule does not freeze last year's price; it ties renewal to the new-business price." },
    ]),
    answer: "nb",
    explain: `In the UK from 2022, a renewal price may not exceed the equivalent new-business price (same customer, cover and channel). So the most is ${formatThousands(nb)}, not ${formatThousands(renew)}. Other markets have their own rules.` };
}

/**
 * questions_trend.js — Episode 7 quiz, acting on trends: the contributions of covers to the
 * book's trend, checking a loss-ratio calculation, a spike read as event or trend, matching a
 * problem to a claims lever, and the weight of one large claim. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep07TR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep07TF = (v, p) => formatFixed(v, p);
const ep07TM = (v) => formatThousands(v);

/** Q6. Fill in what each cover adds to the book's trend, and the total. */
export function ep07Q06(rng) {
  const ad = rng.int(2, 10);
  const bi = rng.int(1, 6) * 2;
  const ws = rng.int(1, 6) * 2;
  const adds = { ad: ep07TR((40 * ad) / 100, 1), bi: ep07TR((25 * bi) / 100, 1), ws: ep07TR((5 * ws) / 100, 1) };
  const book = ep07TR(adds.ad + adds.bi + adds.ws, 1);
  return { id: "ep07-q06", concept: "Covers' contributions to the book's trend", fromEpisode: 7, format: "table",
    prompt: "Each cover adds its share × its loss cost trend, in points. Fill in the three covers, then their total.",
    rows: [{ id: "ad", label: `Accidental damage: 40% × +${ad}%`, value: null }, { id: "bi", label: `Bodily injury: 25% × +${bi}%`, value: null },
      { id: "ws", label: `Windscreen: 5% × +${ws}%`, value: null }, { id: "book", label: "Total of the three", value: null }],
    answer: { ...adds, book }, tolerance: 0.06,
    explain: `Accidental damage: 40% × ${ad}% = ${ep07TF(adds.ad, 1)}. Bodily injury: 25% × ${bi}% = ${ep07TF(adds.bi, 1)}. Windscreen: 5% × ${ws}% = ${ep07TF(adds.ws, 1)}. Total ${ep07TF(adds.ad, 1)} + ${ep07TF(adds.bi, 1)} + ${ep07TF(adds.ws, 1)} = ${ep07TF(book, 1)} points.` };
}

/** Q7. Spot the wrong line in a share-times-trend calculation. */
export function ep07Q07(rng) {
  const lr = rng.int(580, 640) / 10;
  const share = rng.pick([25, 40]);
  const trend = rng.pick([8, 10, 12, 15]);
  const change = ep07TR((share * trend) / 100, 2);
  const lr2 = ep07TR(lr * (1 + change / 100), 1);
  const points = ep07TR(lr2 - lr, 1);
  const wrong = rng.pick(["claims", "lr", "points"]);
  const lines = [
    { id: "share", text: `The cover is ${share}% of claims and its severity rises ${trend}%.` },
    { id: "claims", text: wrong === "claims" ? `Claims rise ${share}% + ${trend}% = ${share + trend}%.` : `Claims rise ${share}% × ${trend}% = ${ep07TF(change, 2)}%.` },
    { id: "lr", text: wrong === "lr" ? `Loss ratio = ${ep07TF(lr, 1)} × ${trend} = ${ep07TF(lr * trend, 1)}%.` : `Loss ratio = ${ep07TF(lr, 1)} × ${ep07TF(1 + change / 100, 4)} = ${ep07TF(lr2, 1)}%.` },
    { id: "points", text: wrong === "points" ? `So the loss ratio rises ${ep07TF(change, 2)} points.` : `So the loss ratio rises ${ep07TF(points, 1)} points.` },
  ];
  const fix = { claims: `the share multiplies the trend: ${share}% × ${trend}% = ${ep07TF(change, 2)}%`,
    lr: `claims are ${ep07TF(1 + change / 100, 4)} times as high: ${ep07TF(lr, 1)} × ${ep07TF(1 + change / 100, 4)} = ${ep07TF(lr2, 1)}%`,
    points: `${ep07TF(change, 2)}% is the rise in claims; the loss ratio rises ${ep07TF(lr, 1)} → ${ep07TF(lr2, 1)}, ${ep07TF(points, 1)} points` }[wrong];
  return { id: "ep07-q07", concept: "Checking a trend calculation", fromEpisode: 7, format: "spotError",
    prompt: `A book's loss ratio is ${ep07TF(lr, 1)}%, premium unchanged. Which line of the working is wrong?`,
    lines, answer: wrong, explain: `The wrong line should say: ${fix}.` };
}

/** Q8. A spike in weekly claims: weather event or trend? */
export function ep07Q08(rng) {
  const event = rng.next() < 0.5;
  const n = rng.int(18, 26);
  const d = rng.int(3, 5);
  const weeks = event ? [n, n + 1, n * rng.int(3, 4), n] : [n, n + d, n + 2 * d, n + 3 * d];
  return { id: "ep07-q08", concept: "Weather event or trend?", fromEpisode: 7, format: "choice",
    prompt: `Weekly claims for one month are in the chart. ${event ? "A hail warning was issued early in week 3." : "There was no unusual weather."} How should you treat the rise?`,
    picture: { kind: "bars", title: "Claims a week", rows: weeks.map((v, i) => ({ label: `Week ${i + 1}`, value: v, text: String(v), tone: "claims" })) },
    options: rng.shuffle([
      { id: "event", text: "A weather event: set it apart", why: event ? "Right: one week spiked after a warning and week 4 is back to normal." : "No: there was no event and the count did not return to normal." },
      { id: "trend", text: "A trend: price and reserve for it", why: event ? "No: a trend would stay up. Week 4 is back to normal." : "Right: it rose every week with no unusual weather: treat it as a trend." },
      { id: "ignore", text: "Ignore it: weekly counts are noise", why: "No: a spike after a hail warning is an event to tag, and a steady climb is a trend to price. Neither is noise to ignore." },
    ]),
    answer: event ? "event" : "trend",
    explain: event ? `Claims were about ${n} a week, jumped to ${weeks[2]} after the hail warning, and returned to ${weeks[3]}. A spike with a cause that fades is a weather event: tag the claims and keep them out of the trend.`
      : `Claims rose every week: ${weeks.join(", ")}, with no unusual cause. A rise that keeps going is a trend: price it and tell reserving.` };
}

const ep07Cases = [
  ["lever1", "Hire-car days per claim keep rising", "Faster cycle time", "Hire cars are paid by the day while a claim is open: shortening the days is the cycle-time lever."],
  ["lever2", "Garages charge very different paint and labour rates", "Repair network", "Agreed prices and quality across garages is what a repair network is for."],
  ["lever3", "Many repairs on old cars cost more than the cars are worth", "Total-loss decision", "When repair costs more than the car's value, the decision is to write it off and pay the value."],
  ["lever4", "Many payments are for crashes the other driver caused", "Recovery", "When another party is at fault, the claim should be paid back by their insurer: recovery."],
];

/** Q9. Match a claims problem to the lever. */
export function ep07Q09(rng) {
  const c = rng.pick(ep07Cases);
  return { id: "ep07-q09", concept: "Matching a problem to a claims lever", fromEpisode: 7, format: "choice",
    prompt: `The claims review finds: "${c[1]}." Which lever fits?`,
    options: rng.shuffle(ep07Cases.map((o) => ({ id: o[0], text: o[2], why: o[0] === c[0] ? `Right: ${o[3]}` : `This lever fits a different problem: ${o[3]}` }))),
    answer: c[0],
    explain: `${c[3]} A lever works on the cause: ask what is driving the cost, then pick the lever that acts on it.` };
}

/** Q10. The weight of one large claim on the book's loss ratio. */
export function ep07Q10(rng) {
  const premium = rng.pick([4500000, 5000000, 5150000, 6000000]);
  const lr = rng.int(580, 640) / 10;
  const claim = rng.pick([1500000, 2000000, 2500000, 3000000]);
  const points = ep07TR((claim / premium) * 100, 1);
  const answer = ep07TR(lr + points, 1);
  return { id: "ep07-q10", concept: "One large claim against the book", fromEpisode: 7, format: "numeric",
    prompt: `A book earns premium of ${ep07TM(premium)} and has a loss ratio of ${ep07TF(lr, 1)}%. One bodily-injury claim of ${ep07TM(claim)} is then paid on top. What is the loss ratio now, in %, to one decimal?`,
    answer, tolerance: 0.1, unit: "%",
    explain: `The claim adds ${ep07TM(claim)} ÷ ${ep07TM(premium)} = ${ep07TF(points, 1)} points. ${ep07TF(lr, 1)} + ${ep07TF(points, 1)} = ${ep07TF(answer, 1)}%. One large claim can outweigh a year of trend, so it goes on the large-loss watch-list instead of into the trend.` };
}

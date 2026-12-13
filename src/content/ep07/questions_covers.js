/**
 * questions_covers.js — Episode 7 quiz, reading claims by cover: the average claim from claims
 * and counts, the book effect of a trend on one cover, diagnosing a jump in severity, which
 * causes are claims inflation drivers, and ranking covers by what they add to the book.
 * Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep07QR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep07QF = (v, p) => formatFixed(v, p);
const ep07QM = (v) => formatThousands(v);
const ep07QCovers = ["Own car", "Property", "Injury"];

/** Q1. Severity of one cover from its claims paid and number of claims. */
export function ep07Q01(rng) {
  const rows = [[rng.int(300, 500), rng.int(26, 40) * 100], [rng.int(200, 400), rng.int(20, 32) * 100], [rng.int(30, 80), rng.int(80, 200) * 100]]
    .map(([count, sev], i) => ({ name: ep07QCovers[i], count, sev, claims: count * sev }));
  const pick = rng.int(0, 2);
  const r = rows[pick];
  return { id: "ep07-q01", concept: "Average claim by cover", fromEpisode: 7, format: "numeric",
    prompt: `Using the table, what is the average claim (severity) on the "${r.name}" cover?`,
    picture: { kind: "table", title: "Claims by cover", header: ["Cover", "Claims paid", "Claims"], rows: rows.map((x) => [x.name, ep07QM(x.claims), String(x.count)]) },
    answer: r.sev, tolerance: 1,
    explain: `Average claim = claims paid ÷ number of claims = ${ep07QM(r.claims)} ÷ ${r.count} = ${ep07QM(r.sev)}. Each cover has its own average, so work cover by cover, not from the book's total.` };
}

/** Q2. A severity trend on one cover moves the book's loss ratio by its share of claims. */
export function ep07Q02(rng) {
  const lr = rng.int(580, 640) / 10;
  const share = rng.pick([40, 25, 25, 5, 5]);
  const trend = rng.pick([5, 8, 10, 12, 15, 20]);
  const change = ep07QR((share * trend) / 100, 2);
  const answer = ep07QR(lr * (1 + change / 100), 1);
  return { id: "ep07-q02", concept: "A cover's trend moves the book by its share", fromEpisode: 7, format: "numeric",
    prompt: `A book's loss ratio is ${ep07QF(lr, 1)}%. One cover is ${share}% of its claims, and that cover's severity rises ${trend}%. With premium unchanged, what is the loss ratio now, in %, to one decimal?`,
    answer, tolerance: 0.1, unit: "%",
    explain: `The book's claims rise by ${share}% × ${trend}% = ${ep07QF(change, 2)}%. Loss ratio = ${ep07QF(lr, 1)} × ${ep07QF(1 + change / 100, 4)} = ${ep07QF(answer, 1)}%. A ${trend}% trend on a cover moves the book only by its share.` };
}

/** Q3. Severity jumped: large claim, inflation or mix? Read the table. */
export function ep07Q03(rng) {
  const kind = rng.pick(["large", "inflation", "mix"]);
  const last = rng.int(30, 40) * 100;
  const grow = (pct) => Math.round((last * (1 + pct / 100)) / 10) * 10;
  const drift = rng.int(2, 3);
  const big = rng.int(5, 8);
  const s0 = rng.int(10, 14);
  const rows = {
    large: [last * rng.int(3, 5), grow(drift), [s0, s0], grow(drift)],
    inflation: [grow(big), grow(big), [s0, s0], grow(big)],
    mix: [grow(big), grow(big), [s0, s0 + rng.int(6, 9)], last],
  }[kind];
  return { id: "ep07-q03", concept: "Inflation, mix or large claims?", fromEpisode: 7, format: "choice",
    prompt: "The average claim jumped this quarter. The rows are: the average claim; the average without the largest claims; the share of dearer vehicles; the average for the same type of car. What is the main cause?",
    picture: { kind: "table", title: "Last quarter → this quarter", header: ["Measure", "Last", "This"], rows: [["Average", ep07QM(last), ep07QM(rows[0])], ["No big ones", ep07QM(last), ep07QM(rows[1])], ["Dearer cars", `${rows[2][0]}%`, `${rows[2][1]}%`], ["Same car", ep07QM(last), ep07QM(rows[3])]] },
    options: rng.shuffle([
      { id: "large", text: "A few large claims", why: kind === "large" ? "Right: take the largest claims out and the average is back near last quarter's, a modest steady drift." : "No: taking the largest claims out barely changes the average, so they are not the cause." },
      { id: "inflation", text: "Claims inflation", why: kind === "inflation" ? "Right: the average rose without the largest claims, and the same type of car costs more." : "Not here: the same type of car does not cost more, or the rise comes from a few claims." },
      { id: "mix", text: "Mix of vehicles", why: kind === "mix" ? "Right: more dearer vehicles, and the same type of car costs the same: the average rose through mix." : "Not here: the share of dearer vehicles has not moved." },
    ]),
    answer: kind,
    explain: { large: "Without the largest claims the average is close to last quarter's: one or two big claims caused the jump. List them on the large-loss watch-list and read the trend on the rest.",
      inflation: "The average rose even without the largest claims, the vehicle mix is unchanged, and the same type of car costs more: claims inflation.",
      mix: "The share of dearer vehicles rose, but a given type of car costs the same: the average rose by mix, not by prices." }[kind] };
}

const ep07QDrivers = ["Dearer repair labour and parts", "ADAS calibration added to repairs", "Rising used-car values on total losses", "Higher hire-car costs", "Higher bodily-injury awards", "Dearer electric-vehicle repairs"];
const ep07QNotDrivers = [["A hailstorm brings 40 claims in a day", "a weather event, a spike in frequency, not a rise in the cost of each claim"], ["More young drivers join the book", "a change of mix between segments, not a price rise"], ["One 2,500,000 claim is paid", "a single large claim, handled on the watch-list, not a trend"], ["Fewer claims per policy this year", "a frequency change, not severity"]];

/** Q4. Which are claims inflation drivers? */
export function ep07Q04(rng) {
  const yes = rng.shuffle(ep07QDrivers).slice(0, 3);
  const no = rng.shuffle(ep07QNotDrivers).slice(0, 2);
  return { id: "ep07-q04", concept: "Claims inflation drivers", fromEpisode: 7, format: "multiSelect",
    prompt: "Which of these are claims inflation drivers, pushing up the cost of each claim? Select all that apply.",
    options: rng.shuffle([...yes.map((text, i) => ({ id: `y${i}`, text, why: "A driver: it raises what each claim of that kind costs to settle." })),
      ...no.map(([text, why], i) => ({ id: `n${i}`, text, why: `Not a driver: ${why}.` }))]),
    answer: yes.map((_, i) => `y${i}`),
    explain: "Claims inflation drivers raise the cost of settling each claim: labour, parts, paint, ADAS calibration, electric-vehicle repairs, used-car values, hire cars and injury awards. Weather events, mix shifts, large claims and frequency changes need different responses." };
}

/** Q5. Rank covers by what each adds to the book's claims: share times loss cost trend. */
export function ep07Q05(rng) {
  const shares = [["Accidental damage", 40], ["Third-party property damage", 25], ["Third-party bodily injury", 25], ["Theft", 5], ["Windscreen", 5]];
  let rows;
  for (let tries = 0; tries < 60; tries += 1) {
    rows = shares.slice(0, 4).map(([name, share], i) => ({ id: `c${i}`, name, share, trend: rng.int(-2, 12), add: 0 }));
    rows.forEach((r) => { r.add = ep07QR((r.share * r.trend) / 100, 2); });
    if (new Set(rows.map((r) => r.add)).size === rows.length) break;
  }
  const order = [...rows].sort((a, b) => b.add - a.add);
  let shown = rng.shuffle(rows);
  for (let tries = 0; tries < 20 && shown.every((x, i) => x.id === order[i].id); tries += 1) shown = rng.shuffle(rows);
  return { id: "ep07-q05", concept: "Contribution to the book's trend", fromEpisode: 7, format: "order",
    prompt: "Rank the covers by how much each adds to the book's claims trend, most first. Each adds its share of claims times its loss cost trend.",
    items: shown.map((r) => ({ id: r.id, text: `${r.name}: ${r.share}% of claims, trend ${r.trend < 0 ? "−" : "+"}${Math.abs(r.trend)}%` })),
    answer: order.map((r) => r.id),
    explain: order.map((r) => `${r.name}: ${r.share}% × ${r.trend < 0 ? "−" : ""}${Math.abs(r.trend)}% = ${ep07QF(r.add, 2)}`).join("; ") + ". A big trend on a small cover adds little; a modest trend on a big cover adds a lot." };
}

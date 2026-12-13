/**
 * lab2.js — Exercise 2: bridge a year's premium from 5,150,000 to 6,210,000, split exactly
 * into volume, mix and rate, as a waterfall, then name what a rate-only report would miss.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum } from "../shared/tiny_book_draw.js";
import { formatFixed } from "../../domain/format.js";
import { labAsk, labOptions, labR } from "./lab_draw.js";

const lab2B = bibleFigures.lab.bridge;
const lab2Pw = bibleFigures.scenarios.price_walk;
const lab2State = { bars: [], group: null };
const lab2Scale = 520 / lab2B.gwp1;
const lab2Base = 600;

/** A waterfall: start, three steps, end. */
function lab2Setup(ctx) {
  const steps = [
    ["This year", 0, lab2B.gwp0, "premium"], ["Volume", lab2B.gwp0, lab2B.volume, "mature"],
    ["Mix", lab2B.gwp0 + lab2B.volume, lab2B.mix, "young"], ["Rate", lab2B.gwp_mixed, lab2B.rate, "families"],
    ["Next year", 0, lab2B.gwp1, "premium"],
  ];
  lab2State.bars = steps.map(([label, from, size, tone], i) => {
    const x = 170 + i * 270;
    const g = ctx.el("g", { style: "opacity: 0" });
    const top = lab2Base - (from + size) * lab2Scale;
    ctx.el("rect", { x, y: top, width: 180, height: size * lab2Scale, rx: 8, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, label, x + 90, lab2Base + 40, { anchor: "middle", size: 26 });
    sceneText(ctx, g, `${from ? "+" : ""}${tbMoney(size)}`, x + 90, top - 14, { anchor: "middle", size: 26, tone: tone });
    return g;
  });
  ctx.el("line", { class: "tb-axis", x1: 140, y1: lab2Base, x2: 1500, y2: lab2Base });
  lab2State.group = ctx.el("g", {});
}

export const lab2Scene1 = {
  id: "lab2-s1", title: "The premium bridge", kind: "film", setup: lab2Setup,
  beats: [
    { caption: `This year the Tiny Book wrote ${tbMoney(lab2B.gwp0)}. Next year, with young drivers grown and 8% rate, it writes ${tbMoney(lab2B.gwp1)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, lab2State.bars[0], 400); await sceneFadeIn(ctx, lab2State.bars[4], 400); } },
    { caption: `Volume first: ${tbMoney(lab2B.pif1 - lab2B.pif0)} more policies at this year's average premium add ${tbMoney(lab2B.volume)}.`,
      run: (ctx) => sceneFadeIn(ctx, lab2State.bars[1], 400),
      more: `Volume effect = extra policies × this year's average premium = (${tbMoney(lab2B.pif1)} − ${tbMoney(lab2B.pif0)}) × (${tbMoney(lab2B.gwp0)} ÷ ${tbMoney(lab2B.pif0)}) = ${tbMoney(lab2B.volume)}. The average premium is used unrounded here (605.882...), so the three parts add up exactly.` },
    { caption: `Mix next: the extra policies are young drivers, who pay more than average. That adds ${tbMoney(lab2B.mix)} with no price change.`,
      run: (ctx) => sceneFadeIn(ctx, lab2State.bars[2], 400),
      more: `Mix effect = premium with the new mix at this year's prices − new policy count × this year's average premium = ${tbMoney(lab2B.gwp_mixed)} − ${tbMoney(lab2B.pif1)} × 605.882... = ${tbMoney(lab2B.mix)}.` },
    { caption: `Rate last: 8% on ${tbMoney(lab2B.gwp_mixed)} adds ${tbMoney(lab2B.rate)}. The three parts add up to the whole change, ${tbMoney(lab2B.change)}.`,
      run: (ctx) => sceneFadeIn(ctx, lab2State.bars[3], 400),
      more: `${tbMoney(lab2B.volume)} + ${tbMoney(lab2B.mix)} + ${tbMoney(lab2B.rate)} = ${tbMoney(lab2B.change)} = ${tbMoney(lab2B.gwp1)} − ${tbMoney(lab2B.gwp0)}. The order matters for the split (volume, then mix, then rate); state the order you use and keep it fixed from month to month.` },
  ],
};

export const lab2Decision1 = {
  id: "lab2-d1", title: "How much is rate?", kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `Premium rose ${tbMoney(lab2B.change)}, and average premium rose ${formatFixed(lab2Pw.combined_pct, 2)}%.`, 800, 190, { anchor: "middle", size: 32 });
    lab2State.group = ctx.el("g", {});
  },
  beats: [
    { caption: "A director says the rate rise brought in the whole increase. How much of it was rate?",
      run: (ctx) => labAsk(ctx, lab2State.group, { prompt: "How much was rate?", answer: "rate",
        options: labOptions([["all", tbMoney(lab2B.change)], ["rate", tbMoney(lab2B.rate)], ["volrate", tbMoney(lab2B.volume + lab2B.rate)]]),
        hints: { all: "That is the whole change: volume and mix are in it too.", volrate: "That still includes volume. Only the third bar is rate." } }) },
    { caption: `Only ${tbMoney(lab2B.rate)} was rate. Volume and mix brought the other ${tbMoney(lab2B.volume + lab2B.mix)}, and mix towards young drivers brings their higher claims too.`,
      run: (ctx) => ctx.wait(500) },
  ],
};

export function lab2Q1(rng) {
  const pif0 = rng.int(50, 90) * 100;
  const pif1 = pif0 + rng.int(2, 9) * 100;
  const avg = rng.int(450, 700);
  const answer = (pif1 - pif0) * avg;
  return { id: "lab2-q1", concept: "Volume effect on premium", fromEpisode: 6, format: "numeric",
    prompt: `Policies rise from ${tbMoney(pif0)} to ${tbMoney(pif1)}; this year's average premium is ${avg}. What is the volume effect on premium?`,
    answer, tolerance: 0.5, explain: `(${tbMoney(pif1)} − ${tbMoney(pif0)}) × ${avg} = ${tbMoney(answer)}.` };
}
export function lab2Q2(rng) {
  const base = rng.int(500, 700) * 10000;
  const rate = rng.pick([0.03, 0.05, 0.06, 0.08]);
  const answer = labR(base * rate, 0);
  return { id: "lab2-q2", concept: "Rate effect on premium", fromEpisode: 5, format: "numeric",
    prompt: `Premium at the new mix and this year's prices is ${tbMoney(base)}. A ${formatFixed(rate * 100, 0)}% rate is taken. What is the rate effect?`,
    answer, tolerance: 0.5, explain: `${tbMoney(base)} × ${formatFixed(rate, 2)} = ${tbMoney(answer)}.` };
}
export function lab2Q3(rng) {
  const v = rng.int(20, 40) * 10000;
  const m = rng.int(-10, 30) * 10000;
  const r = rng.int(30, 50) * 10000;
  return { id: "lab2-q3", concept: "Parts of a premium change", fromEpisode: 6, format: "numeric",
    prompt: `Volume added ${tbMoney(v)}, mix ${tbMoney(m)} and rate ${tbMoney(r)}. What was the total premium change?`,
    answer: v + m + r, tolerance: 0.5, explain: `${tbMoney(v)} + ${tbMoney(m)} + ${tbMoney(r)} = ${tbMoney(v + m + r)}. The parts must add up to the whole.` };
}
export function lab2Q4(rng) {
  const r = rng.pick([1.05, 1.06, 1.08]);
  const mix = rng.pick([1.02, 1.03, 0.98]);
  const answer = labR((r * mix - 1) * 100, 2);
  return { id: "lab2-q4", concept: "Average premium change from rate and mix", fromEpisode: 5, format: "numeric",
    prompt: `Rate ×${formatFixed(r, 2)} and mix ×${formatFixed(mix, 2)}. By what percentage does average premium change, to two decimals?`,
    answer, tolerance: 0.011, unit: "%", explain: `${formatFixed(r, 2)} × ${formatFixed(mix, 2)} = ${formatFixed(r * mix, 4)}, so ${formatFixed(answer, 2)}%. Multiply, do not add.` };
}
export function lab2Q5(rng) {
  return { id: "lab2-q5", concept: "Reading a premium bridge", fromEpisode: 6, format: "choice",
    prompt: "Premium rose 15% and average premium rose 12%, with 8% rate. Which statement is right?",
    options: rng.shuffle([
      { id: "mix", text: "Part of the 12% is mix: the book now holds more higher-premium business", why: "Right: 12% is more than 8% rate, and the gap is mix (and risk change)." },
      { id: "rate", text: "The book took 12% rate", why: "No: average premium change is not rate. Rate was 8%." },
      { id: "volume", text: "Volume explains the 12%", why: "No: volume changes premium, not average premium." },
    ]), answer: "mix", explain: "Average premium = rate × mix (× risk change). With 8% rate, 1.12 ÷ 1.08 = 1.037: about 3.7% came from mix." };
}

export const lab2Exercise = {
  id: "lab2", number: 2, title: "Bridge a year's premium", world: "ep06", background: "#0E4A52",
  kicker: "Exercise 2", blurb: "Split next year's premium change exactly into volume, mix and rate.", quizHeading: "The check",
  scenes: [lab2Scene1, lab2Decision1], quiz: [lab2Q1, lab2Q2, lab2Q3, lab2Q4, lab2Q5], sheet: { lines: [], terms: [] },
};

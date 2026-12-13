/**
 * scenes_pvm.js — Episode 6, scenes 4-5 and decision 2: price-volume-mix. Premium walks from
 * 5,150,000 to 6,210,000 in three floating steps that add up exactly (volume, mix, price); the
 * underwriting result splits into volume and mix (mix takes some back); then a decision on
 * whether to celebrate growth that came all from the thinnest segment.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";

const ep06P = bibleFigures.ep06.pvm.premium;
const ep06R = bibleFigures.ep06.pvm.result;
const ep06G = bibleFigures.ep06.pvm.growth;
const ep06Signed = (v) => (v < 0 ? `−${tbMoney(-v)}` : `+${tbMoney(v)}`);

/**
 * A waterfall: a start bar, floating steps and an end bar, all hidden. `from` is the value
 * at the axis; `k` pixels per unit.
 *
 * @returns {Element[]} One group per bar, in order.
 */
function ep06Waterfall(ctx, o) {
  ctx.el("line", { class: "tb-axis", x1: o.x - 20, y1: o.base, x2: o.x + o.step * (o.bars.length - 1) + o.w + 20, y2: o.base });
  sceneText(ctx, ctx.root, o.note, o.x - 20, o.base + 80, { size: 20, cls: "scene-note" });
  let level = 0;
  return o.bars.map((b, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = o.x + i * o.step;
    const low = b.total ? o.from : Math.min(level, level + b.value);
    const high = b.total ? b.value : Math.max(level, level + b.value);
    if (!b.total) level += b.value; else level = b.value;
    const y = o.base - (high - o.from) * o.k;
    ctx.el("rect", { x, y, width: o.w, height: Math.max(3, (high - low) * o.k), rx: 6, style: `fill: ${b.fill}` }, g);
    sceneText(ctx, g, b.total ? tbMoney(b.value) : ep06Signed(b.value), x + o.w / 2, y - 14, { anchor: "middle", size: 26 });
    sceneText(ctx, g, b.label, x + o.w / 2, o.base + 34, { anchor: "middle", size: 24 });
    return g;
  });
}

const ep06S4State = { bars: [], formula: null };

/** Scene 4 picture: the premium waterfall (axis from 4,500,000), hidden. */
function ep06S4Setup(ctx) {
  ep06S4State.bars = ep06Waterfall(ctx, { x: 150, base: 560, w: 190, step: 270, from: 4500000, k: 0.00025, note: "premium; axis starts at 4,500,000", bars: [
    { label: "Last year", value: ep06P.before, total: true, fill: "var(--tone-premium)" },
    { label: "Volume", value: ep06P.volume, fill: "var(--tone-plan)" },
    { label: "Mix", value: ep06P.mix, fill: "var(--tone-young)" },
    { label: "Price", value: ep06P.price, fill: "var(--colour-amber)" },
    { label: "Next year", value: ep06P.after, total: true, fill: "var(--tone-premium)" },
  ] });
  ep06S4State.formula = sceneText(ctx, ctx.root, `${tbMoney(ep06P.volume)} + ${tbMoney(ep06P.mix)} + ${tbMoney(ep06P.price)} = ${tbMoney(ep06P.total)}`, 800, 80, { anchor: "middle", size: 40 });
  ep06S4State.formula.style.fill = "var(--colour-amber)";
  ep06S4State.formula.style.opacity = "0";
}

/** Episode 6, scene 4. */
export const ep06Scene4 = {
  id: "ep06-s4",
  title: "Price, volume, mix",
  kind: "film",
  setup: ep06S4Setup,
  beats: [
    {
      caption: `Price-volume-mix splits a change into parts that add up exactly. Next year young drivers grow and an ${ep06P.rate_pct}% rate is taken: premium goes ${tbMoney(ep06P.before)} → ${tbMoney(ep06P.after)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep06S4State.bars[0], 400); await sceneFadeIn(ctx, ep06S4State.bars[4], 400); },
      more: `The total change is ${tbMoney(ep06P.after)} − ${tbMoney(ep06P.before)} = ${tbMoney(ep06P.total)}. Price-volume-mix asks how much came from having more policies (volume), from a different blend of them (mix), and from charging more for the same risk (price), with nothing left over.`,
    },
    {
      caption: `Volume: ${tbMoney(ep06P.pif_change)} more policies at last year's blend would bring ${tbMoney(ep06P.before)} × ${tbMoney(ep06P.pif_change)} ÷ ${tbMoney(ep06P.pif_before)} = ${tbMoney(ep06P.volume)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep06S4State.bars[1], 500),
      more: `Volume keeps last year's average premium and asks what ${tbMoney(ep06P.pif_after)} policies instead of ${tbMoney(ep06P.pif_before)} would bring: premium grows in proportion, ${tbMoney(ep06P.before)} × ${tbMoney(ep06P.pif_change)} ÷ ${tbMoney(ep06P.pif_before)} = ${tbMoney(ep06P.volume)}.`,
    },
    {
      caption: `Mix: the new blend at last year's prices brings the rest of the growth: ${tbMoney(ep06P.after_mix)} − ${tbMoney(ep06P.before)} − ${tbMoney(ep06P.volume)} = ${tbMoney(ep06P.mix)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep06S4State.bars[2], 500),
      more: `At last year's prices the new book brings ${tbMoney(ep06P.after_mix)}. Volume explains ${tbMoney(ep06P.volume)} of the growth; the rest, ${tbMoney(ep06P.mix)}, comes from the extra policies being young drivers, the dearest segment, rather than an average blend.`,
    },
    {
      caption: `Price: the ${ep06P.rate_pct}% rate on the new book adds ${tbMoney(ep06P.after_mix)} × ${ep06P.rate_pct}% = ${tbMoney(ep06P.price)}. The three parts sum to ${tbMoney(ep06P.total)} exactly.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep06S4State.bars[3], 500); await sceneFadeIn(ctx, ep06S4State.formula, 500); },
    },
  ],
};

const ep06S5State = { bars: [] };

/** Scene 5 picture: the underwriting-result waterfall from zero, hidden. */
function ep06S5Setup(ctx) {
  ep06S5State.bars = ep06Waterfall(ctx, { x: 220, base: 560, w: 220, step: 300, from: 0, k: 0.0008, note: "underwriting result", bars: [
    { label: "This year", value: ep06R.before, total: true, fill: "var(--tone-profit)" },
    { label: "Volume", value: ep06R.volume, fill: "var(--tone-plan)" },
    { label: "Mix", value: ep06R.mix, fill: "var(--tone-young)" },
    { label: "After the shift", value: ep06R.after, total: true, fill: "var(--tone-profit)" },
  ] });
}

/** Episode 6, scene 5. */
export const ep06Scene5 = {
  id: "ep06-s5",
  title: "Volume is not profit",
  kind: "film",
  setup: ep06S5Setup,
  beats: [
    {
      caption: `The same split on underwriting result, ${tbMoney(ep06R.before)} → ${tbMoney(ep06R.after)}. At the old blend, ${tbMoney(ep06P.pif_change)} more policies would add ${tbMoney(ep06R.before)} × ${tbMoney(ep06P.pif_change)} ÷ ${tbMoney(ep06P.pif_before)} = ${tbMoney(ep06R.volume)}.`,
      run: async (ctx) => { for (const i of [0, 3, 1]) await sceneFadeIn(ctx, ep06S5State.bars[i], 400); },
      more: `After the shift: premium ${tbMoney(ep06R.premium_after)} − running costs ${tbMoney(ep06R.costs_after)} − claims ${tbMoney(ep06R.claims_after)} = ${tbMoney(ep06R.after)}. Volume at the old blend: each policy left ${tbMoney(ep06R.before)} ÷ ${tbMoney(ep06P.pif_before)} = ${tbNum(ep06R.book_left_per_policy, 2)} on average, so ${tbMoney(ep06P.pif_change)} more would add ${tbMoney(ep06R.volume)}.`,
    },
    {
      caption: `Mix takes ${tbMoney(-ep06R.mix)} back: the extra policies are the thinnest-margin ones. ${tbMoney(ep06R.volume)} − ${tbMoney(-ep06R.mix)} = ${tbMoney(ep06R.total)}, the whole change.`,
      run: (ctx) => sceneFadeIn(ctx, ep06S5State.bars[2], 500),
      more: `Each new young driver leaves ${tbMoney(bibleFigures.tiny_book.segments.young.premium)} × 70% − ${tbMoney(bibleFigures.tiny_book.segments.young.loss_cost)} = ${tbNum(ep06R.young_left_per_policy, 0)}, against ${tbNum(ep06R.book_left_per_policy, 2)} for an average policy. ${tbMoney(ep06P.pif_change)} × ${tbNum(ep06R.young_left_per_policy, 0)} = ${tbMoney(ep06R.total)}: exactly the change. Premium grew fast; profit grew slowly.`,
    },
  ],
};

const ep06D2Options = [
  { id: "yes", label: `Celebrate: premium is up ${tbPct(ep06G.premium_pct)}`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "check", label: "Ask why the result grew so much less than the book", x: 200, y: 490, width: 1200, height: 76 },
  { id: "shrink", label: "Stop selling to young drivers at once", x: 200, y: 580, width: 1200, height: 76 },
];
const ep06D2Hints = {
  yes: `Premium grew fastest because the new policies are the dearest, and they bring the most claims. The result grew only ${tbPct(ep06G.result_pct)}.`,
  shrink: `Each young driver still leaves ${tbNum(ep06R.young_left_per_policy, 0)} after claims and costs. Diagnose before cutting.`,
};
const ep06D2State = { group: null, tiles: [] };

/** Episode 6, decision 2. */
export const ep06Decision2 = {
  id: "ep06-d2",
  title: "Celebrate the growth?",
  kind: "decision",
  setup: (ctx) => {
    ep06D2State.tiles = [["Policies", ep06G.pif_pct, "plan"], ["Premium", ep06G.premium_pct, "premium"], ["Result", ep06G.result_pct, "profit"]]
      .map(([label, v, tone], i) => tbTile(ctx, ctx.root, { x: 200 + i * 430, y: 110, w: 340, h: 160, label, value: `+${tbPct(v)}`, tone, size: 56 }));
    ep06D2State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: "All the growth came from young drivers. The sales team wants a party. What do you do?",
      run: async (ctx) => {
        for (;;) {
          ep06D2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep06D2State.group, prompt: "What do you do?", options: ep06D2Options, answer: "check" });
          if (chosen === "check") return;
          ctx.hint(ep06D2Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `Growth all in the thinnest segment: ${tbPct(ep06G.pif_pct)} more policies, but only ${tbPct(ep06G.result_pct)} more result. Grow where each new policy adds margin.`,
      run: async (ctx) => {
        ep06D2State.group.replaceChildren();
        const tile = ep06D2State.tiles[2].group;
        await ctx.animate(tile, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 1200 });
        const note = sceneText(ctx, ctx.root, `each new young driver leaves ${tbNum(ep06R.young_left_per_policy, 0)}; an average policy ${tbNum(ep06R.book_left_per_policy, 2)}`, 800, 360, { anchor: "middle", size: 32 });
        note.style.fill = "var(--colour-amber)";
        note.style.opacity = "0";
        await sceneFadeIn(ctx, note, 500);
      },
    },
  ],
};

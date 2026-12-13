/**
 * scenes_walk.js — Episode 5, scenes 1-2 and decision 1: the board shows average premium up
 * 13.88%; rate change (like-for-like) against premium change; the price walk on the book after
 * the mix shift, step by step (mix, risk change, rate); and the add-or-multiply decision.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbArrow } from "../shared/tiny_book_draw.js";
import { ep05Board, ep05Flip, ep05Bar } from "./ep05_world.js";

const ep05Walk = bibleFigures.ep05.walk;
const ep05Lfl = bibleFigures.ep05.like_for_like;
const ep05Mix = bibleFigures.scenarios.mix_shift;
const ep05P = (v) => tbNum(v, 2);
const ep05OpenState = { board: null, card: null, chips: null };

/** Scene 1 picture: the board (last year, this year, change) and two hidden panels below. */
function ep05OpenSetup(ctx) {
  ep05OpenState.board = ep05Board(ctx, { x: 330, y: 60, w: 940, rows: [["Average premium, last year", "------"],
    ["Average premium, this year", "------"], ["Change", "------"]] });
  const card = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 90, y: 340, width: 640, height: 300, rx: 18, class: "tb-panel" }, card);
  sceneText(ctx, card, "One young driver: same car, same cover", 410, 390, { anchor: "middle", size: 26 });
  sceneText(ctx, card, "Old rates", 230, 460, { anchor: "middle", size: 26, tone: "plan" });
  sceneText(ctx, card, "New rates", 590, 460, { anchor: "middle", size: 26, tone: "plan" });
  sceneText(ctx, card, tbMoney(ep05Lfl.before), 230, 530, { anchor: "middle", size: 48, tone: "premium" });
  sceneText(ctx, card, tbMoney(ep05Lfl.after), 590, 530, { anchor: "middle", size: 48, tone: "premium" });
  tbArrow(ctx, card, 330, 515, 480, 515, "plan");
  sceneText(ctx, card, `× ${tbNum(ep05Lfl.factor, 2)}: rate change +${tbNum(ep05Walk.rate_pct, 0)}%`, 410, 605, { anchor: "middle", size: 28 }).style.fill = "var(--colour-amber)";
  ep05OpenState.card = card;
  const chips = ctx.el("g", { style: "opacity: 0" });
  [["Rate", "amber"], ["Mix", "young"], ["Risk change", "plan"], ["Exposure", "plan"]].forEach(([name, tone], i) => {
    const y = 370 + i * 66;
    ctx.el("rect", { x: 830, y: y - 30, width: 250, height: 50, rx: 25, style: "fill: rgba(255,255,255,0.08); stroke: var(--colour-paper); stroke-width: 2" }, chips);
    const t = sceneText(ctx, chips, name, 955, y + 4, { anchor: "middle", size: 26 });
    t.style.fill = tone === "amber" ? "var(--colour-amber)" : `var(--tone-${tone})`;
    tbArrow(ctx, chips, 1090, y - 5, 1210, 470, "plan");
  });
  ctx.el("rect", { x: 1220, y: 430, width: 300, height: 80, rx: 16, style: "fill: none; stroke: var(--tone-premium); stroke-width: 3" }, chips);
  sceneText(ctx, chips, "Premium change", 1370, 480, { anchor: "middle", size: 28, tone: "premium" });
  ep05OpenState.chips = chips;
}

/** Episode 5, scene 1. */
export const ep05Scene1 = {
  id: "ep05-s1",
  title: "April on the Price Board",
  kind: "film",
  setup: ep05OpenSetup,
  beats: [
    {
      caption: `April. The board says average premium per policy rose from ${ep05P(ep05Walk.before)} to ${ep05P(ep05Walk.after)}: up ${tbNum(ep05Walk.combined_pct, 2)}%. Before celebrating, ask what moved it.`,
      run: async (ctx) => {
        const [last, now, change] = ep05OpenState.board.values;
        await ep05Flip(ctx, last, ep05P(ep05Walk.before));
        await ep05Flip(ctx, now, ep05P(ep05Walk.after));
        await ep05Flip(ctx, change, `+${tbNum(ep05Walk.combined_pct, 2)}%`);
      },
      more: `Average premium is total written premium divided by the number of policies. Last year the Tiny Book's was ${ep05P(ep05Walk.before)}. This year, on a bigger book with more young drivers, it is ${ep05P(ep05Walk.after)}. The change is ${ep05P(ep05Walk.after)} ÷ ${ep05P(ep05Walk.before)} = ${tbNum(ep05Walk.check_factor, 5)}, an increase of ${tbNum(ep05Walk.combined_pct, 2)}%. This episode takes that number apart.`,
    },
    {
      caption: `A rate change is like-for-like: the same customer, car and cover, priced on new rates against old. One young driver: ${tbMoney(ep05Lfl.before)} becomes ${tbMoney(ep05Lfl.after)}, +${tbNum(ep05Walk.rate_pct, 0)}%.`,
      run: (ctx) => sceneFadeIn(ctx, ep05OpenState.card, 600),
      more: `Like-for-like means nothing about the policy changes except the rates used to price it. Price last year's exact policies again on this year's rates and compare: ${tbMoney(ep05Lfl.before)} × ${tbNum(ep05Lfl.factor, 2)} = ${tbMoney(ep05Lfl.after)}. Averaged over every policy, weighted by premium, that is the rate change: the price increase the book really chose to take.`,
    },
    {
      caption: "Premium change is what average premium actually did. Rate is one part; mix, risk change and exposure move it too.",
      run: (ctx) => sceneFadeIn(ctx, ep05OpenState.chips, 700),
      more: "Mix: the shares of segments change, so the average moves even if no price does. Risk change: customers' own policies change (newer cars, different cover, a higher excess). Exposure: how much cover is bought, such as part-year policies. None of these is rate, but all move average premium.",
    },
  ],
};

/** The walk: four bars on an axis that starts at 500, and the factor ledger on the right. */
const ep05WalkSteps = [
  { label: "Last year", value: ep05Walk.before, tone: "premium" },
  { label: "After mix", value: ep05Walk.after_mix, tone: "young" },
  { label: "After risk", value: ep05Walk.after_risk, tone: "expense" },
  { label: "After rate", value: ep05Walk.after, tone: "premium" },
];
const ep05AxisFrom = 500;
const ep05Scale = 2.6;
const ep05WalkState = { bars: [], rows: [] };

/** The factor ledger on the right: one row per step, hidden. */
function ep05LedgerDraw(ctx) {
  const rows = [
    [ep05P(ep05Walk.before), "last year", "plan"],
    [`× ${tbNum(ep05Walk.mix_factor, 5)}`, "mix", "young"],
    [`× ${tbNum(ep05Walk.risk_factor, 2)}`, "risk change", "expense"],
    [`× ${tbNum(ep05Walk.rate_factor, 2)}`, "rate", "amber"],
    [`= ${ep05P(ep05Walk.after)}`, "this year", "premium"],
  ];
  ep05WalkState.rows = rows.map(([fig, name, tone], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const f = sceneText(ctx, g, fig, 1260, 150 + i * 80, { anchor: "end", size: 40 });
    const n = sceneText(ctx, g, name, 1290, 150 + i * 80, { size: 28 });
    for (const node of [f, n]) node.style.fill = tone === "amber" ? "var(--colour-amber)" : `var(--tone-${tone})`;
    return g;
  });
}

/** Scene 2 picture: four empty bars on an axis that starts at 500, and the ledger. */
function ep05WalkSetup(ctx) {
  sceneText(ctx, ctx.root, `average premium; axis starts at ${ep05AxisFrom}`, 110, 672, { size: 20, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 100, y1: 600, x2: 920, y2: 600 });
  ep05WalkState.bars = ep05WalkSteps.map((s, i) => ep05Bar(ctx, ctx.root, { x: 130 + i * 200, base: 600, w: 150, tone: s.tone, label: s.label }));
  ep05LedgerDraw(ctx);
}

/** Show bar i (grown) and ledger row i; `fast` sets them without movement. */
async function ep05WalkShow(ctx, i) {
  const step = ep05WalkSteps[i];
  await ep05WalkState.bars[i].grow((step.value - ep05AxisFrom) * ep05Scale, ep05P(step.value));
  await sceneFadeIn(ctx, ep05WalkState.rows[i], 400);
}

/** Episode 5, scene 2. */
export const ep05Scene2 = {
  id: "ep05-s2",
  title: "The price walk",
  kind: "film",
  setup: ep05WalkSetup,
  beats: [
    {
      caption: "A price walk goes from last year's average to this year's in steps, each one a factor: rate × mix × risk change.",
      run: (ctx) => ep05WalkShow(ctx, 0),
      more: "The walk multiplies because each step is a percentage of where the last step left the average. Start from last year's average premium, apply each factor in turn, and you must land exactly on this year's average. If you do not, something is missing from the walk.",
    },
    {
      caption: `Mix first. Young drivers, who pay most, grew from ${tbMoney(bibleFigures.tiny_book.segments.young.pif)} to ${tbMoney(ep05Mix.young_pif_after)}. With no price changed, the average rises to ${ep05P(ep05Walk.after_mix)}: × ${tbNum(ep05Walk.mix_factor, 5)}.`,
      run: (ctx) => ep05WalkShow(ctx, 1),
      more: `The book after the mix shift has ${tbMoney(ep05Mix.after.pif)} policies and ${tbMoney(ep05Mix.after.gwp)} of premium, so its average is ${tbMoney(ep05Mix.after.gwp)} ÷ ${tbMoney(ep05Mix.after.pif)} = ${ep05P(ep05Walk.after_mix)}. Against ${ep05P(ep05Walk.before)} that is a factor of ${tbNum(ep05Walk.mix_factor, 5)}, or +${tbNum(ep05Walk.mix_pct, 2)}%. Nobody's price changed: there are simply more policies at the highest price.`,
    },
    {
      caption: `Then risk change: customers' own cars, covers and excesses shifting. This year it is × ${tbNum(ep05Walk.risk_factor, 2)}, so the average stays at ${ep05P(ep05Walk.after_risk)}.`,
      run: (ctx) => ep05WalkShow(ctx, 2),
      more: "Risk change is movement inside the policies themselves: customers buying newer or dearer cars, changing cover, choosing a higher excess. It is measured by pricing each policy on the same rates this year and last. In the Tiny Book it is zero this year, but in a real book it is rarely exactly zero.",
    },
    {
      caption: `Last, rate: +${tbNum(ep05Walk.rate_pct, 0)}% on every like-for-like price. ${ep05P(ep05Walk.after_risk)} × ${tbNum(ep05Walk.rate_factor, 2)} = ${ep05P(ep05Walk.after)}, this year's average.`,
      run: async (ctx) => { await ep05WalkShow(ctx, 3); await sceneFadeIn(ctx, ep05WalkState.rows[4], 400); },
    },
  ],
};

const ep05D1Options = [
  { id: "add", label: `Add: ${tbNum(ep05Walk.rate_pct, 0)}% + ${tbNum(ep05Walk.mix_pct, 2)}% = ${tbNum(ep05Walk.added_wrongly_pct, 2)}%`, x: 90, y: 170, width: 900, height: 90 },
  { id: "multiply", label: `Multiply the factors: +${tbNum(ep05Walk.combined_pct, 2)}%`, x: 90, y: 300, width: 900, height: 90 },
  { id: "rate", label: `Only the rate counts: +${tbNum(ep05Walk.rate_pct, 0)}%`, x: 90, y: 430, width: 900, height: 90 },
];
const ep05D1Hints = {
  add: "The rate applies to the average after the mix step, extra premium included. Percentages that chain must multiply.",
  rate: "Rate is one step of the walk. The total change also carries the mix step.",
};
const ep05D1State = { group: null };

/** Episode 5, decision 1. */
export const ep05Decision1 = {
  id: "ep05-d1",
  title: "Add or multiply?",
  kind: "decision",
  setup: (ctx) => {
    ep05LedgerDraw(ctx);
    for (const row of ep05WalkState.rows) row.style.opacity = "1";
    ep05D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Mix gave +${tbNum(ep05Walk.mix_pct, 2)}% and rate +${tbNum(ep05Walk.rate_pct, 0)}%. By how much did average premium change in total?`,
      run: async (ctx) => {
        for (;;) {
          ep05D1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05D1State.group, prompt: "Total change in average premium?", options: ep05D1Options, answer: "multiply" });
          if (chosen === "multiply") return;
          ctx.hint(ep05D1Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `${ep05P(ep05Walk.after)} ÷ ${ep05P(ep05Walk.before)} = ${tbNum(ep05Walk.check_factor, 5)}, so +${tbNum(ep05Walk.combined_pct, 2)}%. Adding gives ${tbNum(ep05Walk.added_wrongly_pct, 2)}%, missing the rate charged on the extra mix premium.`,
      run: async (ctx) => {
        ep05D1State.group.replaceChildren();
        const lines = [`${tbNum(ep05Walk.mix_factor, 5)} × ${tbNum(ep05Walk.rate_factor, 2)} = ${tbNum(ep05Walk.combined_factor, 5)}`,
          `+${tbNum(ep05Walk.combined_pct, 2)}%, not ${tbNum(ep05Walk.added_wrongly_pct, 2)}%`];
        for (const [i, text] of lines.entries()) {
          const node = sceneText(ctx, ctx.root, text, 540, 260 + i * 110, { anchor: "middle", size: 56 });
          node.style.fill = i === 0 ? "var(--colour-amber)" : "var(--colour-paper)";
          node.style.opacity = "0";
          await sceneFadeIn(ctx, node, 500);
        }
      },
      more: `Multiply the factors: ${tbNum(ep05Walk.mix_factor, 5)} × ${tbNum(ep05Walk.risk_factor, 2)} × ${tbNum(ep05Walk.rate_factor, 2)} = ${tbNum(ep05Walk.combined_factor, 5)}, an increase of ${tbNum(ep05Walk.combined_pct, 2)}%. Check it from the board: ${ep05P(ep05Walk.after)} ÷ ${ep05P(ep05Walk.before)} = ${tbNum(ep05Walk.check_factor, 5)}. Adding ${tbNum(ep05Walk.rate_pct, 0)}% and ${tbNum(ep05Walk.mix_pct, 2)}% gives ${tbNum(ep05Walk.added_wrongly_pct, 2)}%, which is short: the ${tbNum(ep05Walk.rate_pct, 0)}% rate is charged on the higher, mixed average, not on last year's.`,
    },
    {
      caption: `Report it as: premium change +${tbNum(ep05Walk.combined_pct, 2)}%, of which rate ${tbNum(ep05Walk.rate_pct, 0)}% and mix ${tbNum(ep05Walk.mix_pct, 2)}%. Never call the ${tbNum(ep05Walk.combined_pct, 2)}% "rate".`,
      run: async (ctx) => {
        const rows = [[`Premium change +${tbNum(ep05Walk.combined_pct, 2)}%`, "premium"], [`of which rate +${tbNum(ep05Walk.rate_pct, 0)}%`, "amber"], [`of which mix +${tbNum(ep05Walk.mix_pct, 2)}%`, "young"]];
        for (const [i, [text, tone]] of rows.entries()) {
          const node = sceneText(ctx, ctx.root, text, 140, 500 + i * 56, { size: 36 });
          node.style.fill = tone === "amber" ? "var(--colour-amber)" : `var(--tone-${tone})`;
          node.style.opacity = "0";
          await sceneFadeIn(ctx, node, 400);
        }
      },
      more: "Calling premium change 'rate' is the classic reporting error. It flatters the book: mix brings premium, but the young drivers who brought it also bring their own claims. Only rate is a higher price for the same risk.",
    },
  ],
};

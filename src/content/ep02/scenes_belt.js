/**
 * scenes_belt.js — Episode 2, scene 1 and decision 1: premium on a conveyor belt from written
 * to earned. One policy earns day by day; annual policies written evenly earn half in the year
 * of writing; a steady book also earns last year's unearned half. The decision: a new book's
 * first-year loss ratio, on written or on earned premium.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep02Ledger, ep02Formula } from "./ep02_world.js";

const ep02We = bibleFigures.ep02.written_earned;
const ep02Fy = bibleFigures.ep02.first_year;
const ep02Pif = bibleFigures.tiny_book.book.pif;

/**
 * A staircase of twelve annual policies, one written each month: the part of each inside
 * "this year" (months 12-24) is amber (earned this year); later parts are dashed (unearned).
 *
 * @param {Object} ctx The scene context.
 * @param {{from: number, to: number, top: number, row: number, withLast: boolean}} o
 *   Months shown (0 = start of last year), first row's top and row pitch.
 * @returns {{last: Element, now: Element, x: function(number): number}} The two sets.
 */
function ep02Stairs(ctx, o) {
  const x = (m) => 160 + ((m - o.from) / (o.to - o.from)) * 1280;
  const part = (g, m1, m2, y, kind) => {
    if (m2 <= m1) return;
    const style = { earned: "fill: var(--colour-amber)", before: "fill: var(--tone-premium); opacity: 0.45",
      unearned: "fill: none; stroke: var(--colour-amber); stroke-width: 2; stroke-dasharray: 6 4" }[kind];
    ctx.el("rect", { x: x(m1) + 1, y, width: x(m2) - x(m1) - 2, height: o.row - 4, rx: 4, style }, g);
  };
  const last = ctx.el("g", { style: "opacity: 0" });
  const now = ctx.el("g", { style: "opacity: 0" });
  for (let r = 0; r < 12; r += 1) {
    const y = o.top + r * o.row;
    if (o.withLast) { part(last, r, 12, y, "before"); part(last, 12, r + 12, y, "earned"); }
    part(now, 12 + r, 24, y, "earned");
    part(now, 24, 24 + r, y, "unearned");
  }
  const base = o.top + 12 * o.row + 8;
  ctx.el("line", { class: "tb-axis", x1: 160, y1: base, x2: 1440, y2: base });
  const years = o.withLast ? [["last year", 0], ["this year", 12], ["next year", 24]] : [["first year", 12], ["second year", 24]];
  for (const [name, m] of years) sceneText(ctx, ctx.root, name, x(m + 6), base + 32, { anchor: "middle", size: 24, cls: "scene-note" });
  for (const m of [12, 24]) {
    if (m > o.from) ctx.el("line", { x1: x(m), y1: o.top - 16, x2: x(m), y2: base, style: "stroke: var(--tone-plan); stroke-width: 2; stroke-dasharray: 8 6; opacity: 0.6" });
  }
  return { last, now, x };
}

const ep02BeltState = { tiles: {}, stairs: null, policy: null, earnedBar: null, notes: [], sum: null, pif: null, snap: null };

/** Scene 1 picture: three tiles, a three-year belt, one policy and the staircase, all hidden. */
function ep02BeltSetup(ctx) {
  ep02Ledger(ctx);
  ep02BeltState.tiles = {};
  [["written", "Written this year", 160, "premium"], ["earned", "Earned this year", 650, undefined], ["unearned", "Unearned at year end", 1140, undefined]]
    .forEach(([key, label, x, tone]) => { ep02BeltState.tiles[key] = tbTile(ctx, ctx.root, { x, y: 70, w: 300, h: 140, label, value: "", tone, size: 46 }); });
  ep02BeltState.tiles.earned.value.style.fill = "var(--colour-amber)";
  ep02BeltState.stairs = ep02Stairs(ctx, { from: 0, to: 36, top: 296, row: 17, withLast: true });
  const x = ep02BeltState.stairs.x;
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: x(18), y: 330, width: x(30) - x(18), height: 64, rx: 10, style: "fill: none; stroke: var(--colour-amber); stroke-width: 3; stroke-dasharray: 12 8" }, g);
  sceneText(ctx, g, `1 July: one policy, ${tbMoney(ep02We.policy_premium)}`, x(24) - 14, 316, { anchor: "end", size: 24 });
  ep02BeltState.policy = g;
  ep02BeltState.earnedBar = ctx.el("rect", { x: x(18), y: 330, width: 0, height: 64, rx: 10, style: "fill: var(--colour-amber)" });
  ep02BeltState.notes = [[`earned ${tbMoney(ep02We.july_earned)}`, x(21)], [`unearned ${tbMoney(ep02We.july_unearned)}`, x(27)]].map(([text, cx]) => {
    const node = sceneText(ctx, ctx.root, text, cx, 432, { anchor: "middle", size: 26 });
    node.style.fill = "var(--colour-amber)";
    node.style.opacity = "0";
    return node;
  });
  const sum = ep02Formula(ctx, ctx.root, [[tbMoney(ep02We.steady_from_last_year)], ["+"], [tbMoney(ep02We.earned_in_year)], ["="], [tbMoney(ep02We.steady_earned), "premium"]], { x: 800, y: 630, size: 40 });
  sum.drawing.parts.get("t4").style.setProperty("--tone-premium", "var(--colour-amber)");
  ep02BeltState.sum = sum;
  ep02BeltState.snap = ctx.el("line", { x1: x(24), y1: 290, x2: x(24), y2: 290, style: "stroke: var(--colour-lime-gold); stroke-width: 6; stroke-linecap: round; opacity: 0" });
  ep02BeltState.pif = sceneText(ctx, ctx.root, `In force on 31 December: ${tbMoney(ep02Pif)} policies`, 800, 630, { anchor: "middle", size: 28 });
  ep02BeltState.pif.style.opacity = "0";
}

/** Episode 2, scene 1. */
export const ep02Scene1 = {
  id: "ep02-s1",
  title: "The conveyor belt",
  kind: "film",
  setup: ep02BeltSetup,
  beats: [
    {
      caption: `Premium on every policy sold in the year is gross written premium: the Tiny Book wrote ${tbMoney(ep02We.gwp)}. Written means sold, not yet earned.`,
      run: (ctx) => ctx.countTo(ep02BeltState.tiles.written.value, 0, ep02We.gwp, 1400, (v) => tbMoney(v)),
      more: `Gross written premium (GWP) adds up the full annual premium of every policy sold in the year, on the day it is sold. The Tiny Book's ${tbMoney(ep02We.gwp)} is ${tbMoney(ep02Pif)} policies at their average premium. "Gross" means before any reinsurance, which comes later in this episode.`,
    },
    {
      caption: `A young driver buys a year's cover on 1 July for ${tbMoney(ep02We.policy_premium)}. The premium is earned day by day, as the cover is used.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02BeltState.policy, 400);
        const x = ep02BeltState.stairs.x;
        const width = x(24) - x(18);
        await ctx.animate(ep02BeltState.earnedBar, [{ width: "0px" }, { width: `${width}px` }], { duration: 1600, easing: "linear" });
        ep02BeltState.earnedBar.setAttribute("width", width);
      },
    },
    {
      caption: `By 31 December half the cover is used: ${tbMoney(ep02We.july_earned)} is earned premium. The other ${tbMoney(ep02We.july_unearned)} is unearned premium, held for the cover still to come.`,
      run: async (ctx) => { for (const n of ep02BeltState.notes) await sceneFadeIn(ctx, n, 350); },
      more: { text: [
        `Earned premium is the part of the premium that pays for cover already given. Six of the policy's twelve months have passed by 31 December, so 6 ÷ 12 × ${tbMoney(ep02We.policy_premium)} = ${tbMoney(ep02We.july_earned)} is earned.`,
        `Unearned premium is the rest: ${tbMoney(ep02We.policy_premium)} − ${tbMoney(ep02We.july_earned)} = ${tbMoney(ep02We.july_unearned)}. It pays for next year's six months, and would go back to the customer if the policy were cancelled. A policy written on 1 April would have ${ep02We.april_months} months earned: ${ep02We.april_months} ÷ 12 × ${tbMoney(ep02We.policy_premium)} = ${tbMoney(ep02We.april_earned)}.`,
      ] },
    },
    {
      caption: `Policies written evenly through the year earn, on average, half in the year of writing: ${tbMoney(ep02We.earned_in_year)} earned, ${tbMoney(ep02We.unearned_year_end)} unearned at year end.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep02BeltState.policy, 300), sceneFadeOut(ctx, ep02BeltState.earnedBar, 300),
          ...ep02BeltState.notes.map((n) => sceneFadeOut(ctx, n, 300))]);
        await sceneFadeIn(ctx, ep02BeltState.stairs.now, 700);
        await ctx.countTo(ep02BeltState.tiles.earned.value, 0, ep02We.earned_in_year, 900, (v) => tbMoney(v));
        await ctx.countTo(ep02BeltState.tiles.unearned.value, 0, ep02We.unearned_year_end, 900, (v) => tbMoney(v));
      },
      more: `Each bar is one month's writing. January's policies are fully earned by December; December's have barely started. On average a policy written evenly through the year has half its cover used by 31 December. Half of ${tbMoney(ep02We.gwp)} is ${tbMoney(ep02We.earned_in_year)} earned, and the same amount is unearned at year end: the amber area against the dashed area.`,
    },
    {
      caption: `A steady book also earns the unearned half of last year's writing: ${tbMoney(ep02We.steady_from_last_year)} + ${tbMoney(ep02We.earned_in_year)} = ${tbMoney(ep02We.steady_earned)} earned this year.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02BeltState.stairs.last, 700);
        await ctx.countTo(ep02BeltState.tiles.earned.value, ep02We.earned_in_year, ep02We.steady_earned, 900, (v) => tbMoney(v));
        await formulaBuild(ctx, ep02BeltState.sum.drawing, ep02BeltState.sum.ids, { each: 300 });
      },
      more: "Last year's policies carried their unearned half into this year, and it is earned now (the amber on the left of this year). When the book writes the same premium each year, the half it earns from last year's writing plus the half from this year's adds up to a full year's premium, so earned equals written. When the book grows or shrinks, the two differ, and that difference matters.",
    },
    {
      caption: "Policies in force counts the policies live on one date. A vehicle-year is one car insured for a year: six months of cover counts as half.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02BeltState.sum.drawing.group, 300);
        ep02BeltState.snap.style.opacity = "1";
        await ctx.animate(ep02BeltState.snap, [{ y2: "290px" }, { y2: "504px" }], { duration: 900, easing: "ease-out" });
        ep02BeltState.snap.setAttribute("y2", 504);
        await sceneFadeIn(ctx, ep02BeltState.pif, 400);
      },
      more: `Policies in force (PIF) is a snapshot: every bar crossing the 31 December line is a live policy, ${tbMoney(ep02Pif)} in the Tiny Book. Vehicle-years measure cover over a period: a car insured all year is one vehicle-year; the 1 July policy gave 0.5 of a vehicle-year this year. Claim frequency is claims per vehicle-year, so the exposure must match the claims' period.`,
    },
  ],
};

/** Decision 1: a new book's first year. */
const ep02D1Answer = "earned";
const ep02D1Options = [
  { id: "written", label: `${tbMoney(ep02Fy.claims)} ÷ ${tbMoney(ep02We.gwp)} = ${tbPct(ep02Fy.lr_on_written_pct)}`, x: 80, y: 500, width: 700, height: 76 },
  { id: "earned", label: `${tbMoney(ep02Fy.claims)} ÷ ${tbMoney(ep02We.earned_in_year)} = ${tbPct(ep02Fy.lr_on_earned_pct)}`, x: 820, y: 500, width: 700, height: 76 },
  { id: "wait", label: "Neither until the second year ends", x: 450, y: 590, width: 700, height: 76 },
];
const ep02D1Hints = {
  written: "Those claims come only from cover already given. Divide by the premium for that same cover.",
  wait: "You can measure now: the cover given so far has a premium of its own, the earned premium.",
};
const ep02D1State = { group: null, ring: null };

/** The first year's staircase, its tiles, and a group for the choice. */
function ep02D1Setup(ctx) {
  ep02Ledger(ctx);
  const stairs = ep02Stairs(ctx, { from: 12, to: 36, top: 252, row: 15, withLast: false });
  stairs.now.style.opacity = "1";
  tbTile(ctx, ctx.root, { x: 130, y: 96, w: 300, h: 130, label: "Written", value: tbMoney(ep02We.gwp), tone: "premium", size: 44 });
  const earned = tbTile(ctx, ctx.root, { x: 620, y: 96, w: 300, h: 130, label: "Earned", value: tbMoney(ep02We.earned_in_year), size: 44 });
  earned.value.style.fill = "var(--colour-amber)";
  tbTile(ctx, ctx.root, { x: 1110, y: 96, w: 300, h: 130, label: "Claims so far", value: tbMoney(ep02Fy.claims), tone: "claims", size: 44 });
  ep02D1State.ring = ctx.el("rect", { x: 610, y: 86, width: 320, height: 150, rx: 22, style: "fill: none; stroke: var(--colour-amber); stroke-width: 5; opacity: 0" });
  ep02D1State.group = ctx.el("g", { class: "ep02-d1-choice" });
}

/** Ask until the learner divides by earned premium. */
async function ep02D1Ask(ctx) {
  for (;;) {
    ep02D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep02D1State.group, prompt: "Which loss ratio is right?",
      options: ep02D1Options, answer: ep02D1Answer });
    if (chosen === ep02D1Answer) return;
    ctx.hint(ep02D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 2, decision 1. */
export const ep02Decision1 = {
  id: "ep02-d1",
  title: "The first year",
  kind: "decision",
  setup: ep02D1Setup,
  beats: [
    {
      caption: `A new book's first year: ${tbMoney(ep02We.gwp)} written, ${tbMoney(ep02We.earned_in_year)} earned, and ${tbMoney(ep02Fy.claims)} of claims on the cover given so far. Which loss ratio is right?`,
      run: (ctx) => ep02D1Ask(ctx),
    },
    {
      caption: `Claims belong to the cover already given, so divide by earned premium: ${tbPct(ep02Fy.lr_on_earned_pct)}. Dividing by written premium halves it and flatters any growing book.`,
      run: async (ctx) => { ep02D1State.group.replaceChildren(); await sceneFadeIn(ctx, ep02D1State.ring, 500); },
      more: `Written premium includes cover not yet given: the dashed half of the staircase. No claims can have happened on it yet. ${tbMoney(ep02Fy.claims)} ÷ ${tbMoney(ep02We.gwp)} = ${tbPct(ep02Fy.lr_on_written_pct)} looks wonderful but compares claims on half a year of cover with a full year of premium. ${tbMoney(ep02Fy.claims)} ÷ ${tbMoney(ep02We.earned_in_year)} = ${tbPct(ep02Fy.lr_on_earned_pct)} matches like with like: the same loss ratio as the steady Tiny Book. Any growing book has more written than earned, so the trap always flatters growth.`,
    },
  ],
};

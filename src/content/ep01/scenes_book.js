/**
 * scenes_book.js — Episode 1, scene 3 and decision 1: what each segment earns. Four rows,
 * one per segment; each row is a bar of 100 units of premium split into claims (the loss
 * ratio), running costs (30) and what is left. The decision asks which segment is closest to
 * losing money before the "left" part is revealed.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbSegments } from "../shared/tiny_book_draw.js";

const ep01Ep = bibleFigures.ep01;
const ep01Seg = bibleFigures.tiny_book.segments;
const ep01LrList = tbSegments().map((s) => tbPct(s.loss_ratio_pct));
const ep01RowX = 520;
const ep01RowW = 800;
const ep01Unit = ep01RowW / 100;
const ep01RowTop = 130;
const ep01RowGap = 112;

/** Parts of each row, keyed by segment, rebuilt by every setup. */
const ep01RowsState = { rows: [] };

/**
 * Draw the four rows: label, premium, loss-cost text and the three bar parts, all hidden.
 *
 * @param {Object} ctx The scene context.
 * @returns {void}
 */
function ep01RowsSetup(ctx) {
  sceneText(ctx, ctx.root, "of every 100 of premium", ep01RowX + ep01RowW / 2, 92, { anchor: "middle", size: 24, cls: "scene-note" });
  ep01RowsState.rows = tbSegments().map((seg, i) => {
    const y = ep01RowTop + i * ep01RowGap;
    const left = ep01Ep.segments[i];
    const name = sceneText(ctx, ctx.root, seg.name, 60, y + 30, { size: 30, tone: seg.tone });
    const premium = sceneText(ctx, ctx.root, `premium ${tbMoney(seg.premium)}`, 60, y + 64, { size: 22 });
    const cost = sceneText(ctx, ctx.root, `loss cost ${tbNum(seg.frequency, 2)} × ${tbMoney(seg.severity)} = ${tbMoney(seg.loss_cost)}`, 60, y + 92, { size: 22, tone: "claims" });
    const part = (from, width, tone, text, above = false) => {
      const g = ctx.el("g", { style: "opacity: 0" });
      ctx.el("rect", { x: ep01RowX + from * ep01Unit, y, width: Math.max(2, width * ep01Unit - 3), height: 60, rx: 8, style: `fill: var(--tone-${tone})` }, g);
      const label = sceneText(ctx, g, text, ep01RowX + (from + width / 2) * ep01Unit, above ? y - 10 : y + 40,
        { anchor: "middle", size: 26, tone: above ? tone : undefined });
      if (!above) label.style.fill = "#14232B";
      return g;
    };
    const claims = part(0, seg.loss_ratio_pct, "claims", tbPct(seg.loss_ratio_pct));
    const costs = part(seg.loss_ratio_pct, 30, "expense", "30");
    const rest = part(seg.loss_ratio_pct + 30, left.left_per_100, "profit", tbNum(left.left_per_100, 1), true);
    const money = sceneText(ctx, ctx.root, `leaves ${tbMoney(left.left)}`, ep01RowX + ep01RowW + 24, y + 40, { size: 24, tone: "profit" });
    for (const node of [name, premium, cost, money]) node.style.opacity = "0";
    return { seg, left, name, premium, cost, claims, costs, rest, money };
  });
}

/** Fade in one named part of every row, top to bottom. */
async function ep01RowsShow(ctx, key, ms = 350) {
  for (const row of ep01RowsState.rows) await sceneFadeIn(ctx, row[key], ms);
}

/** Episode 1, scene 3. */
export const ep01Scene3 = {
  id: "ep01-s3",
  title: "What each segment earns",
  kind: "film",
  setup: ep01RowsSetup,
  beats: [
    {
      caption: `Each segment has its own average premium. Young drivers pay most, ${tbMoney(ep01Seg.young.premium)} a year; mature drivers pay ${tbMoney(ep01Seg.mature.premium)}.`,
      run: async (ctx) => { await ep01RowsShow(ctx, "name", 200); await ep01RowsShow(ctx, "premium", 250); },
    },
    {
      caption: `Loss cost is what claims cost per policy: frequency times average claim. For young drivers, ${tbNum(ep01Seg.young.frequency, 2)} × ${tbMoney(ep01Seg.young.severity)} = ${tbMoney(ep01Seg.young.loss_cost)}.`,
      run: (ctx) => ep01RowsShow(ctx, "cost"),
      more: {
        title: "Loss cost, segment by segment",
        text: [
          "Frequency is the number of claims per policy per year; the average claim is what one claim costs. Multiply them for the expected claims cost of one policy.",
          ...tbSegments().map((s) => `${s.name}: ${tbNum(s.frequency, 2)} × ${tbMoney(s.severity)} = ${tbMoney(s.loss_cost)} per policy.`),
        ],
      },
    },
    {
      caption: `Loss cost divided by premium is the loss ratio: ${ep01LrList.slice(0, 3).join(", ")} and ${ep01LrList[3]} of every 100 of premium.`,
      run: (ctx) => ep01RowsShow(ctx, "claims", 450),
      more: [
        "The loss ratio is the share of premium that goes on claims.",
        tbSegments().map((s) => `${s.name}: ${tbMoney(s.loss_cost)} ÷ ${tbMoney(s.premium)} = ${tbPct(s.loss_ratio_pct)}`).join("; ") + ".",
        "The bars are drawn to scale: each one is 100 units long, so the red part is the loss ratio.",
      ].join("\n\n"),
    },
    {
      caption: "Running the business costs another 30 of every 100 of premium, in every segment. What remains is the margin.",
      run: (ctx) => ep01RowsShow(ctx, "costs", 400),
      more: "Running costs cover staff, systems, marketing and payments to firms that sell for you. In the Tiny Book they take 30 of every 100 of premium in every segment. Episode 2 breaks them down and names the ratios.",
    },
  ],
};

/** The segment the learner must find, and its four buttons. */
const ep01D1Answer = ep01Ep.closest_to_loss;
const ep01D1Options = tbSegments().map((s, i) => ({ id: s.key, label: s.name, x: 90 + i * 360, y: 596, width: 340, height: 80 }));
const ep01D1State = { group: null };

/** The rows as scene 3 left them, plus a group for the choice. */
function ep01D1Setup(ctx) {
  ep01RowsSetup(ctx);
  for (const row of ep01RowsState.rows) {
    for (const key of ["name", "premium", "cost", "claims", "costs"]) row[key].style.opacity = "1";
  }
  ep01D1State.group = ctx.el("g", { class: "ep01-d1-choice" });
}

/** Ask until the learner finds the segment closest to losing money. */
async function ep01D1Ask(ctx) {
  for (;;) {
    ep01D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep01D1State.group,
      prompt: "Which segment is closest to losing money?", options: ep01D1Options, answer: ep01D1Answer });
    if (chosen === ep01D1Answer) return;
    ctx.hint("Add 30 to that segment's loss ratio and compare it with 100. Which comes nearest?", 4500);
    await ctx.wait(4500);
  }
}

const ep01Young = ep01Ep.segments.find((r) => r.key === "young");
const ep01Mature = ep01Ep.segments.find((r) => r.key === "mature");

/** Episode 1, decision 1. */
export const ep01Decision1 = {
  id: "ep01-d1",
  title: "Closest to the edge",
  kind: "decision",
  setup: ep01D1Setup,
  beats: [
    {
      caption: "Before the answer: claims and running costs are paid. Which segment is closest to losing money?",
      run: (ctx) => ep01D1Ask(ctx),
    },
    {
      caption: `Young drivers: ${tbNum(ep01Seg.young.loss_ratio_pct, 1)} + 30 = ${tbNum(ep01Seg.young.combined_ratio_pct, 1)}, leaving ${tbNum(ep01Young.left_per_100, 1)} of every 100. The highest premium is not the highest margin.`,
      run: async (ctx) => { ep01D1State.group.replaceChildren(); await ep01RowsShow(ctx, "rest", 350); },
      more: tbSegments().map((s, i) => `${s.name}: 100 − ${tbPct(s.loss_ratio_pct)} − 30 = ${tbNum(ep01Ep.segments[i].left_per_100, 1)} left of every 100.`).join("\n\n"),
    },
    {
      caption: `In money, mature drivers leave the most: ${tbMoney(ep01Mature.left)}. Young drivers leave ${tbMoney(ep01Young.left)}. The book leaves ${tbMoney(ep01Ep.book_left)} in all.`,
      run: (ctx) => ep01RowsShow(ctx, "money", 300),
      more: {
        title: "What each segment leaves, in money",
        text: [
          "Premium, less running costs (30% of premium), less claims:",
          ...ep01Ep.segments.map((r) => `${r.name}: ${tbMoney(r.premium)} − ${tbMoney(r.costs)} − ${tbMoney(r.claims)} = ${tbMoney(r.left)}.`),
          `The book: ${tbMoney(bibleFigures.tiny_book.book.gwp)} − ${tbMoney(ep01Ep.book_costs)} − ${tbMoney(bibleFigures.tiny_book.book.claims)} = ${tbMoney(ep01Ep.book_left)}, which is the four segments added up.`,
        ],
      },
    },
  ],
};

/**
 * scenes_blend.js — Episode 6, scenes 1-2 and decision 1: the book as a blend (blocks whose
 * widths are shares of premium and heights are loss ratios); young drivers grow from 1,000 to
 * 1,500 and the widths reshuffle while every block stands still; then the decision "the loss
 * ratio rose 0.6 points: what changed?" and the reveal, the book line rising.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { ep06Blend, ep06Table } from "./ep06_world.js";

const ep06B = bibleFigures.ep06.blend;
const ep06Lrs = ep06B.rows.map((r) => r.loss_ratio_pct);
const ep06Before = ep06B.rows.map((r) => r.share_before_pct);
const ep06After = ep06B.rows.map((r) => r.share_after_pct);
const ep06Young = ep06B.rows[0];
const ep06BlendAt = { x: 140, base: 560, w: 1000, scale: 6, lrs: ep06Lrs };
const ep06Sum = (shares) => ep06B.rows.map((r, i) => `${tbNum(shares[i], 1)}% × ${tbNum(r.loss_ratio_pct, 1)}`).join(" + ");
const ep06S1State = { blend: null, widths: null };

/** Scene 1 picture: the blend at the Tiny Book's shares, blocks and line hidden. */
function ep06S1Setup(ctx) {
  ep06S1State.blend = ep06Blend(ctx, { ...ep06BlendAt, shares: ep06Before, book: ep06B.before.loss_ratio_pct });
  for (const b of ep06S1State.blend.blocks) for (const n of [b.rect, b.lr, b.share, b.name]) n.style.opacity = "0";
  ep06S1State.blend.line.style.opacity = "0";
  ep06S1State.blend.gauge.style.opacity = "0";
  const widths = ctx.el("g", { style: "opacity: 0" });
  let left = ep06BlendAt.x;
  for (const share of ep06Before) {
    const right = left + (share / 100) * ep06BlendAt.w;
    ctx.el("path", { d: `M ${left + 4} 610 v -10 M ${left + 4} 605 H ${right - 4} M ${right - 4} 600 v 10`, style: "stroke: var(--colour-amber); stroke-width: 3; fill: none" }, widths);
    left = right;
  }
  sceneText(ctx, widths, "the widths are the mix", ep06BlendAt.x + ep06BlendAt.w / 2, 650, { anchor: "middle", size: 26 }).style.fill = "var(--colour-amber)";
  ep06S1State.widths = widths;
}

/** Episode 6, scene 1. */
export const ep06Scene1 = {
  id: "ep06-s1",
  title: "The book is a blend",
  kind: "film",
  setup: ep06S1Setup,
  beats: [
    {
      caption: "May, in the Mixing Room. The book is a blend of four segments. Each block's width is its share of premium; its height is its loss ratio.",
      run: async (ctx) => {
        for (const b of ep06S1State.blend.blocks) {
          await ctx.animate(b.rect, [{ opacity: 0, transform: "translateY(30px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 450, easing: "ease-out" });
          for (const n of [b.rect, b.lr, b.share, b.name]) n.style.opacity = "1";
        }
      },
      more: `Shares of premium: ${ep06B.rows.map((r) => `${r.name.toLowerCase()} ${tbMoney(r.premium_before)} of ${tbMoney(ep06B.before.gwp)} = ${tbPct(r.share_before_pct)}`).join("; ")}. The heights are each segment's own loss ratio, from Episode 1.`,
    },
    {
      caption: `The book's loss ratio is the average height, weighted by width: ${tbPct(ep06B.before.loss_ratio_pct)}. No segment has that loss ratio itself.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep06S1State.blend.line, 600); await sceneFadeIn(ctx, ep06S1State.blend.gauge, 400); },
      more: `Weight each segment's loss ratio by its share of premium and add: ${ep06Sum(ep06Before)} = ${tbPct(ep06B.weighted_before_pct)}. The same figure as total claims ÷ total premium: ${tbMoney(ep06B.before.claims)} ÷ ${tbMoney(ep06B.before.gwp)} = ${tbPct(ep06B.before.loss_ratio_pct)}.`,
    },
    {
      caption: "Mix is the widths: the shares of segments, channels or covers. Change them and the book moves, even when no block does.",
      run: (ctx) => sceneFadeIn(ctx, ep06S1State.widths, 600),
    },
  ],
};

const ep06S2State = { blend: null, pif: null, avg: null };

/** Scene 2 picture: the blend at the old shares, the book line hidden, two tiles. */
function ep06S2Setup(ctx) {
  ep06S2State.blend = ep06Blend(ctx, { ...ep06BlendAt, shares: ep06Before, book: ep06B.before.loss_ratio_pct });
  ep06S2State.blend.line.style.opacity = "0";
  ep06S2State.blend.gauge.style.opacity = "0";
  ep06S2State.pif = tbTile(ctx, ctx.root, { x: 1310, y: 150, w: 260, h: 150, label: "Young drivers", value: tbMoney(ep06Young.pif_before), tone: "young", size: 50 });
  ep06S2State.avg = tbTile(ctx, ctx.root, { x: 1310, y: 340, w: 260, h: 150, label: "Average premium", value: tbNum(ep06B.before.avg_premium, 2), tone: "premium", size: 46 });
}

/** Episode 6, scene 2. */
export const ep06Scene2 = {
  id: "ep06-s2",
  title: "Young drivers grow",
  kind: "film",
  setup: ep06S2Setup,
  beats: [
    {
      caption: `Young drivers grow from ${tbMoney(ep06Young.pif_before)} to ${tbMoney(ep06Young.pif_after)} policies. Nothing else changes: no price, no claims cost per policy, no other segment.`,
      run: (ctx) => ctx.countTo(ep06S2State.pif.value, ep06Young.pif_before, ep06Young.pif_after, 1200, (v) => tbMoney(v)),
    },
    {
      caption: `Their share of premium rises from ${tbPct(ep06Young.share_before_pct)} to ${tbPct(ep06Young.share_after_pct)}, and the others' shares shrink. Watch the heights: every block stands still.`,
      run: (ctx) => ep06S2State.blend.shift(ep06Before, ep06After, 1600),
      more: `After the shift the book's premium is ${tbMoney(ep06B.after.gwp)}. Shares: ${ep06B.rows.map((r) => `${r.name.toLowerCase()} ${tbMoney(r.premium_after)} = ${tbPct(r.share_after_pct)}`).join("; ")}. Mature drivers, families and prestige cars did not lose a single policy: their shares fall only because the total grew.`,
    },
    {
      caption: `Average premium rises from ${tbNum(ep06B.before.avg_premium, 2)} to ${tbNum(ep06B.after.avg_premium, 2)}, +${tbNum(ep06B.avg_premium_change_pct, 2)}%, with no price changed: the dearest segment simply weighs more.`,
      run: (ctx) => ctx.countTo(ep06S2State.avg.value, ep06B.before.avg_premium, ep06B.after.avg_premium, 1200, (v) => tbNum(v, 2)),
      more: `Average premium = total premium ÷ policies: ${tbMoney(ep06B.after.gwp)} ÷ ${tbMoney(ep06B.after.pif)} = ${tbNum(ep06B.after.avg_premium, 2)}, against ${tbNum(ep06B.before.avg_premium, 2)} before: a factor of ${tbNum(ep06B.avg_premium_factor, 5)}. This is the mix step of Episode 5's price walk.`,
    },
  ],
};

const ep06D1Options = [
  { id: "worse", label: "Young drivers' claims got worse", x: 760, y: 130, width: 780, height: 90 },
  { id: "mix", label: "Mix: more of the highest loss ratio", x: 760, y: 245, width: 780, height: 90 },
  { id: "inflation", label: "Claims inflation in every segment", x: 760, y: 360, width: 780, height: 90 },
  { id: "price", label: "Prices were cut", x: 760, y: 475, width: 780, height: 90 },
];
const ep06D1Hints = {
  worse: `Young drivers' loss ratio is ${tbPct(ep06Young.loss_ratio_pct)} in both columns: their claims did not rise against their premium.`,
  inflation: "Every segment's loss ratio is unchanged, so no segment's claims rose against its premium.",
  price: `No price changed, and average premium rose ${tbNum(ep06B.avg_premium_change_pct, 2)}%.`,
};
const ep06D1State = { table: null, group: null, blend: null };

/** Episode 6, decision 1. */
export const ep06Decision1 = {
  id: "ep06-d1",
  title: `The loss ratio rose ${tbNum(ep06B.rise_pts, 1)} points`,
  kind: "decision",
  setup: (ctx) => {
    ep06D1State.table = ep06Table(ctx, { x: 100, y: 150, header: ["loss ratio", "last month", "this month"], cols: [0, 400, 600],
      rows: [...ep06B.rows.map((r) => [r.name, tbPct(r.loss_ratio_pct), tbPct(r.loss_ratio_after_pct)]), ["Book", tbPct(ep06B.before.loss_ratio_pct), tbPct(ep06B.after.loss_ratio_pct)]],
      tones: [...ep06B.rows.map((r) => r.key), "plan"], gap: 70 });
    ep06D1State.blend = ep06Blend(ctx, { ...ep06BlendAt, shares: ep06Before, book: ep06B.before.loss_ratio_pct });
    ep06D1State.blend.group.style.opacity = "0";
    ep06D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The month-end pack: the book's loss ratio rose ${tbNum(ep06B.rise_pts, 1)} points, from ${tbPct(ep06B.before.loss_ratio_pct)} to ${tbPct(ep06B.after.loss_ratio_pct)}. What changed?`,
      run: async (ctx) => {
        for (;;) {
          ep06D1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep06D1State.group, prompt: "What changed?", options: ep06D1Options, answer: "mix" });
          if (chosen === "mix") return;
          ctx.hint(ep06D1Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `Mix. Young drivers' width grew from ${tbPct(ep06Young.share_before_pct)} to ${tbPct(ep06Young.share_after_pct)}; every block kept its height, and the weighted average rose to ${tbPct(ep06B.after.loss_ratio_pct)}.`,
      run: async (ctx) => {
        ep06D1State.group.replaceChildren();
        await sceneFadeOut(ctx, ep06D1State.table, 300);
        await sceneFadeIn(ctx, ep06D1State.blend.group, 400);
        const from = ep06B.before.loss_ratio_pct;
        await Promise.all([ep06D1State.blend.shift(ep06Before, ep06After, 1800),
          ctx.countTo(sceneText(ctx, ctx.root, "", -50, -50, { size: 1 }), from, ep06B.after.loss_ratio_pct, 1800, (v) => { ep06D1State.blend.setBook(v); return ""; })]);
        ep06D1State.blend.setBook(ep06B.after.loss_ratio_pct);
      },
      more: `The book is the same weighted average with new weights: ${ep06Sum(ep06After)} = ${tbPct(ep06B.weighted_after_pct)}. Check with totals: ${tbMoney(ep06B.after.claims)} ÷ ${tbMoney(ep06B.after.gwp)} = ${tbPct(ep06B.after.loss_ratio_pct)}. More weight on the highest block lifts the average, though no block moved.`,
    },
    {
      caption: "The trap: reading a mix effect as segment deterioration. Check each segment's own result before blaming one.",
      run: async (ctx) => {
        for (const b of ep06D1State.blend.blocks) {
          await ctx.animate(b.rect, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 500 });
        }
      },
      more: "A rising book loss ratio has two possible sources: segments getting worse, or the blend moving towards the worse segments. Look at each segment's own loss ratio first. Here every one is unchanged, so the whole rise is mix: a question of where the book is growing, not of claims.",
    },
  ],
};

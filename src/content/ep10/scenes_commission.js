/**
 * scenes_commission.js — Episode 10, scene 5 and decision 1: the affinity scheme's own business
 * as a bar of 100, the commission at which it breaks even (a slider the learner drives), and
 * the partner's ask: 3 points more commission for 20% more volume.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { ep10Backdrop, ep10Sum, ep10Stack100, ep10Signed } from "./ep10_world.js";

const ep10S = bibleFigures.ep10.scheme;
const ep10Now = ep10S.now;
const ep10Ask = ep10S.ask;
const ep10Vals = (c) => ({ claims: ep10S.loss_ratio_pct, commission: c, other: ep10S.other_pct, left: 100 - ep10S.loss_ratio_pct - ep10S.other_pct - c });
const ep10BeState = { stack: null, combined: null, result: null, tag: null, sum: null, slider: null };
const ep10Lo = ep10S.slider[0].commission_pct;
const ep10Hi = ep10S.slider[ep10S.slider.length - 1].commission_pct;
const ep10CRow = (c) => ep10S.slider.find((r) => r.commission_pct === c);

/** Write the combined ratio and the result for a commission rate. */
function ep10BeShow(c) {
  ep10BeState.stack.set(ep10Vals(c));
  ep10BeState.combined.textContent = `combined ratio ${tbNum(ep10S.loss_ratio_pct + ep10S.other_pct + c, 1)}`;
  ep10Signed(ep10BeState.result, ep10CRow(c).result);
  ep10BeState.result.textContent = `result ${ep10BeState.result.textContent}`;
}

/** Scene 5: the legend, an empty bar of 100, and the readouts. */
function ep10BeSetup(ctx) {
  ep10Backdrop(ctx);
  [["claims", "claims"], ["commission", "amber"], ["other costs", "expense"], ["left", "profit"]].forEach(([text, tone], i) => {
    ctx.el("circle", { cx: 272 + i * 240, cy: 150, r: 12, style: tone === "amber" ? "fill: var(--colour-amber)" : `fill: var(--tone-${tone})` });
    sceneText(ctx, ctx.root, text, 294 + i * 240, 159, { size: 24 });
  });
  sceneText(ctx, ctx.root, "of every 100 of the scheme's premium", 260, 225, { size: 24, cls: "scene-note" });
  ep10BeState.stack = ep10Stack100(ctx, ctx.root, { x: 260, y: 250, unit: 9, h: 90 });
  ep10BeState.combined = sceneText(ctx, ctx.root, "", 260, 410, { size: 36 });
  ep10BeState.result = sceneText(ctx, ctx.root, "", 260, 470, { size: 40 });
  ep10BeState.tag = sceneText(ctx, ctx.root, `break-even at ${ep10S.break_even_commission_pct}`, 260 + (ep10S.loss_ratio_pct + ep10S.break_even_commission_pct) * 9, 385, { anchor: "middle", size: 26, tone: "sun" });
  ep10BeState.tag.style.opacity = "0";
  ep10BeState.sum = ep10Sum(ctx, "ep10be", [tbMoney(ep10Now.premium), "×", tbPct(ep10Now.margin_pct), "=", tbMoney(ep10Now.result)], { x: 860, y: 470, size: 40, tone: "profit" });
  ep10BeState.slider = ctx.el("g", {});
}

/** Episode 10, scene 5. */
export const ep10Scene5 = {
  id: "ep10-s5",
  title: "Break-even commission",
  kind: "film",
  setup: ep10BeSetup,
  beats: [
    {
      caption: `Of every 100 of the scheme's premium, ${ep10S.loss_ratio_pct} goes on claims, ${ep10S.commission_pct} on commission and ${ep10S.other_pct} on other costs. ${tbNum(ep10Now.margin_pct, 0)} is left: a combined ratio of ${tbNum(ep10Now.combined_pct, 1)}.`,
      run: async (ctx) => {
        const v = ep10Vals(ep10S.commission_pct);
        const order = ["claims", "commission", "other", "left"];
        for (let i = 1; i <= order.length; i += 1) { ep10BeState.stack.set(v, order.slice(0, i)); await ctx.wait(450); }
        ep10BeState.combined.textContent = `combined ratio ${tbNum(ep10Now.combined_pct, 1)}`;
      },
      more: `The scheme's combined ratio is its loss ratio ${ep10S.loss_ratio_pct} + commission ${ep10S.commission_pct} + other costs ${ep10S.other_pct} = ${tbNum(ep10Now.combined_pct, 1)}. Under 100 means a profit. The ${ep10S.other_pct} for other costs is the Tiny Book's non-commission running cost from Episode 2.`,
    },
    {
      caption: `On ${tbMoney(ep10Now.premium)} of premium, ${tbPct(ep10Now.margin_pct)} is ${tbMoney(ep10Now.result)} a year. The scheme pays its way, but with only ${tbNum(ep10Now.margin_pct, 0)} points of cushion.`,
      run: async (ctx) => { await ep10BeState.sum.build(ctx); ep10Signed(ep10BeState.result, ep10Now.result); ep10BeState.result.textContent = `result ${ep10BeState.result.textContent}`; },
    },
    {
      caption: `Watch commission rise and the margin shrink. At ${ep10S.break_even_commission_pct} points it is gone: break-even commission = 100 − ${ep10S.loss_ratio_pct} − ${ep10S.other_pct} = ${ep10S.break_even_commission_pct}. Above that, the scheme loses money.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10BeState.sum.drawing.group, 200);
        for (let c = ep10S.commission_pct; c <= ep10S.break_even_commission_pct; c += 1) { ep10BeShow(c); await ctx.wait(350); }
        await sceneFadeIn(ctx, ep10BeState.tag, 300);
      },
      more: `Commission is the one cost the partner's terms set. Everything else is fixed for now: claims ${ep10S.loss_ratio_pct} and other costs ${ep10S.other_pct}. So the most commission the business can bear is what remains of 100: 100 − ${ep10S.loss_ratio_pct} − ${ep10S.other_pct} = ${ep10S.break_even_commission_pct}. At ${ep10S.break_even_commission_pct}% the result is zero; each point more takes ${tbMoney(ep10CRow(ep10S.break_even_commission_pct - 1).result)} off it.`,
    },
    {
      caption: `Now drag the commission from ${ep10Lo}% to ${ep10Hi}%. Each point moves the result by ${tbMoney(ep10CRow(ep10Lo).result - ep10CRow(ep10Lo + 1).result)}, and the line crosses zero at ${ep10S.break_even_commission_pct}.`,
      run: async (ctx) => {
        ep10BeShow(ep10S.break_even_commission_pct);
        await sceneFadeIn(ctx, ep10BeState.tag, 100);
        const stops = ep10S.slider.map((r) => ({ value: r.commission_pct, label: r.commission_pct % 2 === 0 ? `${r.commission_pct}%` : "" }));
        await ctx.ask({ type: "slider", root: ep10BeState.slider, prompt: "Commission", x1: 300, x2: 1200, y: 580, min: ep10Lo, max: ep10Hi, step: 1, value: ep10S.break_even_commission_pct,
          stops, format: (v) => `${v}%`, onChange: (v) => ep10BeShow(v), until: (v, seen) => seen.has(ep10Lo) && seen.has(ep10Hi), answer: ep10S.commission_pct });
      },
      more: `Each point of commission is 1% of ${tbMoney(ep10Now.premium)} = ${tbMoney(ep10Now.premium / 100)}. At ${ep10Lo}% the result is ${tbMoney(ep10CRow(ep10Lo).result)}; at ${ep10S.commission_pct}%, ${tbMoney(ep10Now.result)}; at ${ep10S.break_even_commission_pct}%, zero; at ${ep10Hi}%, ${tbMoney(ep10CRow(ep10Hi).result)}. A partner paid beyond break-even is costing the book money on every policy.`,
    },
  ],
};

const ep10D1Options = [
  { id: "accept", label: `Accept: ${ep10S.ask_volume_pct}% more volume will pay for ${ep10S.ask_points} points`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "refuse", label: "Refuse: no rise in commission could ever pay", x: 200, y: 490, width: 1200, height: 76 },
  { id: "counter", label: "Not as asked: work out what that volume can pay", x: 200, y: 580, width: 1200, height: 76 },
];
const ep10D1Hints = {
  accept: `The ${ep10S.ask_points} points apply to all of the scheme's premium, not only the new ${ep10S.ask_volume_pct}%. The margin falls from ${tbNum(ep10Now.margin_pct, 0)} points to ${tbNum(ep10Ask.margin_pct, 0)}: what is that on the larger premium?`,
  refuse: `The scheme leaves ${tbNum(ep10Now.margin_pct, 0)} points of margin, so some rise could still pay. How many points can ${ep10S.ask_volume_pct}% more volume carry?`,
};
const ep10D1State = { group: null, sums: [], tiles: [], need: [], bars: [] };

/** Decision 1: the partner's message, three tiles and the sums for the reveal. */
function ep10D1Setup(ctx) {
  ep10Backdrop(ctx);
  sceneText(ctx, ctx.root, `Partner: "Raise our commission by ${ep10S.ask_points} points and we bring ${ep10S.ask_volume_pct}% more policies."`, 800, 120, { anchor: "middle", size: 32 });
  ep10D1State.tiles = [["Commission now", tbPct(ep10S.commission_pct, 0), "sun"], ["Result now", tbMoney(ep10Now.result), "profit"], ["Break-even commission", tbPct(ep10S.break_even_commission_pct, 0), "plan"]]
    .map(([label, value, tone], i) => tbTile(ctx, ctx.root, { x: 150 + i * 470, y: 170, w: 420, h: 150, label, value, tone, size: 52 }).group);
  const big = { x: 780, size: 36 };
  ep10D1State.sums = [
    ep10Sum(ctx, "ep10da", [tbMoney(ep10Now.premium), "×", `${ep10S.ask_points}%`, "=", tbMoney(ep10S.extra_commission_old)], { ...big, y: 190, tone: "claims", label: `${ep10S.ask_points} points on today's premium` }),
    ep10Sum(ctx, "ep10db", [tbMoney(ep10S.extra_premium), "×", tbPct(ep10Ask.margin_pct), "=", tbMoney(ep10S.new_business_profit)], { ...big, y: 270, tone: "profit", label: "new business at the new margin" }),
    ep10Sum(ctx, "ep10dc", [tbMoney(ep10S.new_business_profit), "−", tbMoney(ep10S.extra_commission_old), "=", tbMoney(ep10S.result_change)], { ...big, y: 350, tone: "claims", label: "change in result" }),
    ep10Sum(ctx, "ep10dd", [tbMoney(ep10Now.result), "−", tbMoney(-ep10S.result_change), "=", tbMoney(ep10Ask.result)], { ...big, y: 430, tone: "claims", label: "result after the deal" }),
  ];
  ep10D1State.need = [
    ep10Sum(ctx, "ep10de", [tbMoney(ep10S.need_premium), "×", tbPct(ep10Ask.margin_pct), "=", tbMoney(ep10Now.result)], { ...big, y: 190, tone: "profit", label: `premium needed at ${ep10S.new_commission_pct}%` }),
    ep10Sum(ctx, "ep10df", [tbMoney(ep10Ask.premium), "×", tbPct(ep10S.max_margin_pct), "=", tbMoney(ep10S.keep.result)], { ...big, y: 270, tone: "profit", label: `${ep10S.ask_volume_pct}% more volume at ${tbNum(ep10S.max_commission_pct, 1)}%` }),
  ];
  const unit = 900 / ep10S.need_policies;
  ep10D1State.bars = [["Today", ep10S.policies, "premium"], [`With ${ep10S.ask_volume_pct}% more`, ep10S.new_policies, "premium"], [`Needed to stay level at ${ep10S.new_commission_pct}%`, ep10S.need_policies, "claims"]].map(([label, n, tone], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, label, 60, 395 + i * 80, { size: 24 });
    ctx.el("rect", { x: 480, y: 360 + i * 80, width: n * unit, height: 50, rx: 8, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, `${tbMoney(n)} policies`, 496, 395 + i * 80, { size: 26 }).style.fill = "#14232B";
    return g;
  });
  ep10D1State.group = ctx.el("g", {});
}

/** Ask until the learner chooses to work out what the volume can pay. */
async function ep10D1Ask(ctx) {
  for (;;) {
    ep10D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep10D1State.group, prompt: "What do you answer?", options: ep10D1Options, answer: "counter" });
    if (chosen === "counter") return;
    ctx.hint(ep10D1Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 10, decision 1. */
export const ep10Decision1 = {
  id: "ep10-d1",
  title: "Three points for twenty per cent",
  kind: "decision",
  setup: ep10D1Setup,
  beats: [
    {
      caption: `The scheme asks for ${ep10S.ask_points} points more commission, ${tbPct(ep10S.commission_pct, 0)} to ${tbPct(ep10S.new_commission_pct, 0)}, for ${ep10S.ask_volume_pct}% more volume. Work out what it does to the result, then answer.`,
      run: (ctx) => ep10D1Ask(ctx),
    },
    {
      caption: `The ${ep10S.ask_points} points apply to all the scheme's premium: ${tbMoney(ep10S.extra_commission_old)} more. The extra volume earns only ${tbMoney(ep10S.new_business_profit)}. The result falls from ${tbMoney(ep10Now.result)} to ${tbMoney(ep10Ask.result)}.`,
      run: async (ctx) => {
        ep10D1State.group.replaceChildren();
        for (const t of ep10D1State.tiles) await sceneFadeOut(ctx, t, 200);
        for (const s of ep10D1State.sums) await s.build(ctx);
      },
      more: `New policies: ${tbMoney(ep10S.policies)} × 1.${ep10S.ask_volume_pct / 10} = ${tbMoney(ep10S.new_policies)}, so premium ${tbMoney(ep10Ask.premium)}, ${tbMoney(ep10S.extra_premium)} more. At ${ep10S.new_commission_pct}% commission the margin is 100 − ${ep10S.loss_ratio_pct} − ${ep10S.new_commission_pct} − ${ep10S.other_pct} = ${tbNum(ep10Ask.margin_pct, 1)}%. Check: ${tbMoney(ep10Ask.premium)} × ${tbNum(ep10Ask.margin_pct, 1)}% = ${tbMoney(ep10Ask.result)}, the same ${tbMoney(ep10Ask.result)} as ${tbMoney(ep10Now.result)} − ${tbMoney(-ep10S.result_change)}. More volume at a thinner margin earned less.`,
    },
    {
      caption: `To stay level at ${ep10S.new_commission_pct}%, the scheme would need ${tbMoney(ep10S.need_policies)} policies, ${ep10S.need_volume_pct}% more. With ${ep10S.ask_volume_pct}% more, the most to give is ${tbNum(ep10S.extra_points_ok, 1)} points, to ${tbNum(ep10S.max_commission_pct, 1)}%.`,
      run: async (ctx) => {
        for (const s of ep10D1State.sums) await sceneFadeOut(ctx, s.drawing.group, 200);
        for (const s of ep10D1State.need) await s.build(ctx);
        for (const g of ep10D1State.bars) await sceneFadeIn(ctx, g, 400);
      },
      more: `Volume needed at ${ep10S.new_commission_pct}%: ${tbMoney(ep10Now.result)} ÷ ${tbPct(ep10Ask.margin_pct, 0)} = ${tbMoney(ep10S.need_premium)} of premium, which is ${tbMoney(ep10S.need_policies)} policies. Commission the extra 20% can carry: the result to protect, ${tbMoney(ep10Now.result)}, divided by ${tbMoney(ep10Ask.premium)} is a margin of ${tbNum(ep10S.max_margin_pct, 1)}%, so commission can be 100 − ${ep10S.loss_ratio_pct} − ${ep10S.other_pct} − ${tbNum(ep10S.max_margin_pct, 1)} = ${tbNum(ep10S.max_commission_pct, 1)}%. Offering that keeps the result at ${tbMoney(ep10S.keep.result)}. A partner who wants more must bring more.`,
    },
  ],
};

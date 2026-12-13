/**
 * scenes_funnel.js — Episode 4, scenes 1-2. Scene 1: the new-business funnel filling and
 * leaking (requests, declines and referrals, quotes, sales, conversion rate). Scene 2: the
 * renewal grid (85 blocks of 100 policies): retention, lapses and the mid-term cancellation.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbArrow } from "../shared/tiny_book_draw.js";
import { ep04Say, ep04Drops, ep04Sum } from "./ep04_world.js";

const ep04Fn = bibleFigures.ep04.funnel;
const ep04Cx = 500;
const ep04Wide = 880;
const ep04FnState = { parts: {}, labels: {}, leaks: {}, sum: null };

/** A trapezoid between two horizontal edges, centred on the funnel's axis. */
function ep04Slab(ctx, y1, y2, w1, w2, fill) {
  const pts = [[ep04Cx - w1 / 2, y1], [ep04Cx + w1 / 2, y1], [ep04Cx + w2 / 2, y2], [ep04Cx - w2 / 2, y2]];
  return ctx.el("polygon", { points: pts.map((p) => p.join(",")).join(" "), style: `fill: ${fill}; opacity: 0` });
}

/** Fade a funnel piece in from the top downwards and keep it. */
async function ep04FnReveal(ctx, node) {
  await ctx.animate(node, [{ opacity: 1, clipPath: "inset(0 0 100% 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { duration: 800, easing: "ease-out" });
  node.style.opacity = "1";
}

/** A leak: an arrow out of the funnel and a coloured label, hidden until shown. */
function ep04FnLeak(ctx, text, y) {
  const g = ctx.el("g", { style: "opacity: 0" });
  tbArrow(ctx, g, 935, y - 10, 980, y - 10, "claims");
  ep04Say(ctx, g, text, 995, y, { size: 30, colour: "ember" });
  return g;
}

/** Scene 1 picture: the funnel's pieces, labels and leaks, all hidden. */
function ep04FnSetup(ctx) {
  const wide = (n) => (ep04Wide * n) / ep04Fn.requests;
  const [w1, w2, w3] = [wide(ep04Fn.requests), wide(ep04Fn.quotes), wide(ep04Fn.sales)];
  const blue = "var(--tone-premium)";
  const p = ep04FnState.parts;
  p.r1 = ep04Slab(ctx, 100, 190, w1, w1, blue);
  p.c1 = ep04Slab(ctx, 190, 270, w1, w2, blue);
  p.r2 = ep04Slab(ctx, 270, 360, w2, w2, blue);
  p.c2 = ep04Slab(ctx, 360, 450, w2, w3, blue);
  p.r3 = ep04Slab(ctx, 450, 540, w3, w3, "var(--colour-amber)");
  const label = (key, text, y, colour) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ep04Say(ctx, g, text, 1010, y, { size: 36, colour });
    ep04FnState.labels[key] = g;
  };
  label("r1", `${tbMoney(ep04Fn.requests)} quote requests`, 155);
  label("r2", `${tbMoney(ep04Fn.quotes)} quotes`, 325);
  label("r3", `${tbMoney(ep04Fn.sales)} sales`, 505, "amber");
  const l = ep04FnState.leaks;
  l.declined = ep04FnLeak(ctx, `${tbMoney(ep04Fn.declined)} declined`, 222);
  l.referred = ep04FnLeak(ctx, `${tbMoney(ep04Fn.referred)} referred`, 258);
  l.no = ep04FnLeak(ctx, `${tbMoney(ep04Fn.quotes - ep04Fn.sales)} said no`, 420);
  ep04FnState.sum = ep04Sum(ctx, "ep04fn", ["conversion rate", "=", tbMoney(ep04Fn.sales), "÷", tbMoney(ep04Fn.quotes), "=", tbPct(ep04Fn.conversion_pct)], { x: 800, y: 620, size: 40 });
}

/** Episode 4, scene 1. */
export const ep04Scene1 = {
  id: "ep04-s1",
  title: "Filling the funnel",
  kind: "film",
  setup: ep04FnSetup,
  beats: [
    {
      caption: `Every sale starts as a request: someone asks for a price. In a year the Tiny Book receives ${tbMoney(ep04Fn.requests)} requests, and the funnel fills.`,
      run: async (ctx) => {
        const drops = ep04Drops(ctx, ctx.root, { x1: ep04Cx - 400, x2: ep04Cx + 400, y0: 60, y1: 190, n: 16, fill: "var(--colour-paper)" });
        await ep04FnReveal(ctx, ep04FnState.parts.r1);
        await Promise.all([drops, sceneFadeIn(ctx, ep04FnState.labels.r1, 400)]);
      },
    },
    {
      caption: `Not every request gets a price. We decline ${tbMoney(ep04Fn.declined)} outright and refer ${tbMoney(ep04Fn.referred)} to an underwriter to decide. That leaves ${tbMoney(ep04Fn.quotes)} quotes.`,
      run: async (ctx) => {
        await ep04FnReveal(ctx, ep04FnState.parts.c1);
        await Promise.all([sceneFadeIn(ctx, ep04FnState.leaks.declined, 450), sceneFadeIn(ctx, ep04FnState.leaks.referred, 450)]);
        await ep04FnReveal(ctx, ep04FnState.parts.r2);
        await sceneFadeIn(ctx, ep04FnState.labels.r2, 400);
      },
      more: {
        title: "Quotes, declines and referrals",
        text: [
          "A quote is the price we offer one person who asked for it. A decline means the rules say we will not quote at all, for example a risk outside appetite. A referral means the request goes to an underwriter, a person who decides by hand.",
          `Quote requests: ${tbMoney(ep04Fn.declined)} declined + ${tbMoney(ep04Fn.referred)} referred + ${tbMoney(ep04Fn.quotes)} quoted = ${tbMoney(ep04Fn.requests)}. The funnel here starts at requests; later pages count conversion from quotes.`,
        ],
      },
    },
    {
      caption: `Each quote is an offer, and most people say no. ${tbMoney(ep04Fn.sales)} accept: those are sales, the policies we write for the first time.`,
      run: async (ctx) => {
        await ep04FnReveal(ctx, ep04FnState.parts.c2);
        await sceneFadeIn(ctx, ep04FnState.leaks.no, 450);
        await ep04FnReveal(ctx, ep04FnState.parts.r3);
        await sceneFadeIn(ctx, ep04FnState.labels.r3, 400);
      },
    },
    {
      caption: `Conversion rate is sales divided by quotes: ${tbMoney(ep04Fn.sales)} ÷ ${tbMoney(ep04Fn.quotes)} = ${tbPct(ep04Fn.conversion_pct)}. Of every 100 quotes, ${tbNum(ep04Fn.conversion_pct, 0)} become policies.`,
      run: (ctx) => ep04FnState.sum.build(ctx),
      more: `Conversion rate answers one question: of the people we quoted, how many bought? ${tbMoney(ep04Fn.sales)} ÷ ${tbMoney(ep04Fn.quotes)} = 0.03, which is ${tbPct(ep04Fn.conversion_pct)}. Quotes that were declined or referred are not in the bottom of the sum, because they were never offered a price. A conversion rate always names what it divides by: here it is quotes, not requests.`,
    },
    {
      caption: "The funnel narrows at every step. Conversion is the narrowest, and it is where a rival's lower price shows first.",
      run: async (ctx) => {
        const lower = ep04Drops(ctx, ctx.root, { x1: ep04Cx - 400, x2: ep04Cx + 400, y0: 100, y1: 360, n: 16, fill: "var(--colour-paper)" });
        const neck = ep04Drops(ctx, ctx.root, { x1: ep04Cx, x2: ep04Cx, y0: 360, y1: 540, n: 1, fill: "var(--colour-amber)" });
        await Promise.all([lower, neck]);
      },
    },
  ],
};

const ep04RnState = { blocks: [], notes: {}, timeline: null, sums: {} };
const ep04RnCols = 17;
const ep04RnX = (i) => 244 + (i % ep04RnCols) * 66;
const ep04RnY = (i) => 100 + Math.floor(i / ep04RnCols) * 66;

/** Scene 2 picture: 85 blocks of 100 policies (hidden), the sums and the policy-year line. */
function ep04RnSetup(ctx) {
  const total = ep04Fn.invited / 100;
  ep04RnState.blocks = Array.from({ length: total }, (_, i) => ctx.el("rect", { x: ep04RnX(i), y: ep04RnY(i), width: 56, height: 56, rx: 8,
    style: "fill: var(--tone-premium); opacity: 0" }));
  const s = ep04RnState.sums;
  s.invited = ep04Say(ctx, ctx.root, `${tbMoney(ep04Fn.invited)} renewal invitations; each block is 100 policies`, 800, 465, { size: 30, anchor: "middle" });
  s.invited.style.opacity = "0";
  s.keep = ep04Sum(ctx, "ep04kp", ["retention rate", "=", tbMoney(ep04Fn.renewed), "÷", tbMoney(ep04Fn.invited), "=", tbPct(ep04Fn.retention_pct)], { x: 800, y: 520, size: 38 });
  s.lapse = ep04Sum(ctx, "ep04lp", ["lapse rate", "=", tbMoney(ep04Fn.lapsed), "÷", tbMoney(ep04Fn.invited), "=", tbPct(ep04Fn.lapse_pct)], { x: 800, y: 580, size: 38, tone: "claims" });
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { class: "tb-axis", x1: 244, y1: 595, x2: 1356, y2: 595 }, g);
  ep04Say(ctx, g, "policy starts", 244, 640, { size: 26 });
  ep04Say(ctx, g, "renewal invitation", 1356, 640, { size: 26, anchor: "end" });
  ctx.el("circle", { cx: 800, cy: 595, r: 14, style: "fill: var(--colour-ember)" }, g);
  ep04Say(ctx, g, "cancels mid-term", 800, 555, { size: 26, anchor: "middle", colour: "ember" });
  ep04RnState.timeline = g;
}

/** Fade blocks in, staggered; returns when the last has appeared. */
async function ep04RnShow(ctx, from, to) {
  for (let i = from; i < to; i += 1) {
    ctx.animate(ep04RnState.blocks[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).then(() => { ep04RnState.blocks[i].style.opacity = "1"; });
    if (i % 4 === 3) await ctx.wait(40);
  }
  await ctx.wait(350);
}

/** Episode 4, scene 2. */
export const ep04Scene2 = {
  id: "ep04-s2",
  title: "Renewals",
  kind: "film",
  setup: ep04RnSetup,
  beats: [
    {
      caption: `A year on, each policy comes up for renewal and its customer gets a renewal invitation. The Tiny Book sends ${tbMoney(ep04Fn.invited)}.`,
      run: async (ctx) => { await ep04RnShow(ctx, 0, ep04Fn.invited / 100); await sceneFadeIn(ctx, ep04RnState.sums.invited, 400); },
    },
    {
      caption: `${tbMoney(ep04Fn.renewed)} accept. Retention rate is renewed policies divided by invitations: ${tbMoney(ep04Fn.renewed)} ÷ ${tbMoney(ep04Fn.invited)} = ${tbPct(ep04Fn.retention_pct)}.`,
      run: async (ctx) => {
        await ep04RnState.sums.keep.build(ctx);
        for (let i = ep04Fn.renewed / 100; i < ep04Fn.invited / 100; i += 1) ep04RnState.blocks[i].style.opacity = "0.3";
      },
      more: `Retention rate measures how many invited customers stay. ${tbMoney(ep04Fn.renewed)} ÷ ${tbMoney(ep04Fn.invited)} = 0.8, which is ${tbPct(ep04Fn.retention_pct)}. In the picture each block is 100 policies, so 68 of the 85 blocks stay (${tbMoney(ep04Fn.renewed)} ÷ 100 = 68).`,
    },
    {
      caption: `The other ${tbMoney(ep04Fn.lapsed)} let the policy lapse: lapse rate = ${tbMoney(ep04Fn.lapsed)} ÷ ${tbMoney(ep04Fn.invited)} = ${tbPct(ep04Fn.lapse_pct)}. Retention and lapse rate always add to 100%.`,
      run: async (ctx) => {
        for (let i = ep04Fn.renewed / 100; i < ep04Fn.invited / 100; i += 1) ep04RnState.blocks[i].style.fill = "var(--colour-ember)";
        for (let i = ep04Fn.renewed / 100; i < ep04Fn.invited / 100; i += 1) ep04RnState.blocks[i].style.opacity = "1";
        await ep04RnState.sums.lapse.build(ctx);
      },
    },
    {
      caption: "Some customers leave sooner: a mid-term cancellation ends the policy before its renewal invitation. Retention only counts customers who reach the invitation, so it never sees them.",
      run: async (ctx) => {
        for (const g of [ep04RnState.sums.keep.drawing.group, ep04RnState.sums.lapse.drawing.group]) g.style.opacity = "0";
        await sceneFadeOut(ctx, ep04RnState.sums.invited, 300);
        await sceneFadeIn(ctx, ep04RnState.timeline, 500);
      },
      more: "A policy runs for a year. A mid-term cancellation is a customer who ends it part-way through: they sold the car, found a cheaper price, or stopped paying. They never receive a renewal invitation, so they are in neither the retained nor the lapsed count. A volume report that shows only retention misses them; the policy count needs them subtracted separately.",
    },
  ],
};

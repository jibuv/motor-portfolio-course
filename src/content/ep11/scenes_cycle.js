/**
 * scenes_cycle.js — Episode 11, scenes 1-2: why act (young drivers' thin margin), the action
 * cycle and the action plan; then the lever menu, base rate against relativity, and the three
 * gauges every lever moves.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbSegments } from "../shared/tiny_book_draw.js";
import { ep11Backdrop, ep11Gauge, ep11Lever, ep11Still } from "./ep11_world.js";

const ep11Young = bibleFigures.tiny_book.segments.young;
const ep11Left = bibleFigures.ep01.segments[0].left_per_100;
const ep11Steps = ["Diagnose", "Options", "Impact", "Decide", "Implement", "Measure"];
const ep11CycleState = { bar: null, ring: null, nodes: [], card: null, rows: [] };

/** Scene 1: young drivers' bar of 100, the six-step ring and an action-plan card. */
function ep11CycleSetup(ctx) {
  ep11Backdrop(ctx);
  ep11CycleState.bar = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep11CycleState.bar, "Young drivers, of every 100 of premium", 80, 120, { size: 26, tone: "young" });
  const parts = [[0, ep11Young.loss_ratio_pct, "claims", tbPct(ep11Young.loss_ratio_pct)], [ep11Young.loss_ratio_pct, 30, "expense", "30"], [ep11Young.loss_ratio_pct + 30, ep11Left, "profit", ""]];
  for (const [from, w, tone, text] of parts) {
    ctx.el("rect", { x: 80 + from * 4.6, y: 140, width: Math.max(4, w * 4.6 - 3), height: 56, rx: 8, style: `fill: var(--tone-${tone})` }, ep11CycleState.bar);
    if (text) sceneText(ctx, ep11CycleState.bar, text, 80 + (from + w / 2) * 4.6, 177, { anchor: "middle", size: 24 }).style.fill = "#14232B";
  }
  sceneText(ctx, ep11CycleState.bar, `${tbNum(ep11Left, 1)} left`, 560, 236, { anchor: "end", size: 26, tone: "profit" });
  const cx = 1120;
  const cy = 360;
  ep11CycleState.ring = ctx.el("ellipse", { cx, cy, rx: 250, ry: 230, style: "fill: none; stroke: var(--colour-teal); stroke-width: 3; stroke-dasharray: 12 10; opacity: 0" });
  ep11CycleState.nodes = ep11Steps.map((name, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
    const x = cx + Math.cos(a) * 250;
    const y = cy + Math.sin(a) * 230;
    const g = ctx.el("g", { style: "opacity: 0" });
    const plate = ctx.el("rect", { x: x - 105, y: y - 30, width: 210, height: 60, rx: 30, style: "fill: #333A45; stroke: var(--colour-teal); stroke-width: 3" }, g);
    sceneText(ctx, g, name, x, y + 10, { anchor: "middle", size: 28 });
    return { g, plate };
  });
  ep11CycleState.card = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 70, y: 290, width: 560, height: 360, rx: 20, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-amber); stroke-width: 3" }, ep11CycleState.card);
  sceneText(ctx, ep11CycleState.card, "Action plan", 100, 340, { size: 32, tone: "plan" });
  ep11CycleState.rows = [["What", "young-driver rate"], ["Owner", "pricing team"], ["By when", "next price release"], ["Expected", "from the impact"], ["Measured by", "a price test"]].map(([k, v], i) => {
    const g = ctx.el("g", { style: "opacity: 0" }, ep11CycleState.card);
    sceneText(ctx, g, k, 100, 400 + i * 54, { size: 26, cls: "scene-note" });
    sceneText(ctx, g, v, 300, 400 + i * 54, { size: 26 });
    return g;
  });
}

/** Episode 11, scene 1. */
export const ep11Scene1 = {
  id: "ep11-s1",
  title: "From seeing to doing",
  kind: "film",
  setup: ep11CycleSetup,
  beats: [
    {
      caption: `September. Young drivers leave just ${tbNum(ep11Left, 1)} of every 100 of premium. Spotting a problem is half the job; acting on it well is the other half.`,
      run: (ctx) => sceneFadeIn(ctx, ep11CycleState.bar, 600),
      more: `From Episode 1: young drivers pay ${tbMoney(ep11Young.premium)} and cost ${tbMoney(ep11Young.loss_cost)} in claims, a loss ratio of ${tbPct(ep11Young.loss_ratio_pct)}. Running costs take 30, so 100 − ${tbNum(ep11Young.loss_ratio_pct, 1)} − 30 = ${tbNum(ep11Left, 1)} is left of every 100. One bad claims year would wipe it out. This episode is about doing something about it, and proving what the action did.`,
    },
    {
      caption: "Every action follows one cycle: diagnose, list the options, estimate the impact, decide, implement, then measure what really happened.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11CycleState.ring, 400);
        for (const n of ep11CycleState.nodes) {
          await sceneFadeIn(ctx, n.g, 260);
          n.plate.style.fill = "#2E5F66";
        }
      },
      more: "Diagnose: find the cause, not just the symptom. Options: list every lever that reaches the cause. Impact: estimate what each would do to premium, volume and loss ratio. Decide: choose, with the people who hold the lever. Implement: make the change safely. Measure: check what really happened against what you expected, then start again.",
    },
    {
      caption: "Write it down as an action plan: what changes, who owns it, by when, the impact expected and how it will be measured.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11CycleState.card, 400);
        for (const r of ep11CycleState.rows) await sceneFadeIn(ctx, r, 250);
      },
    },
  ],
};

const ep11Menu = [["Base", "rate"], ["Segment", "relativities"], ["Underwriting", "rules"], ["Discounts", ""], ["Optional", "extra covers"], ["Excess", "structures"], ["Marketing", ""], ["Channel", "terms"], ["Claims", "initiatives"]];
const ep11MenuState = { levers: [], bars: [], gauges: [], barGroup: null, gaugeGroup: null };

/** Scene 2: nine levers, four segment price bars, three gauges. */
function ep11MenuSetup(ctx) {
  ep11Backdrop(ctx);
  ep11MenuState.levers = ep11Menu.map((lines, i) => {
    const lever = ep11Lever(ctx, ctx.root, 110 + i * 172, 80, lines.filter(Boolean), 140);
    lever.group.style.opacity = "0";
    return lever;
  });
  ep11MenuState.barGroup = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep11MenuState.barGroup, "Price by segment", 80, 380, { size: 24, cls: "scene-note" });
  ep11MenuState.bars = tbSegments().map((seg, i) => {
    const h = seg.premium / 10;
    const x = 90 + i * 130;
    sceneText(ctx, ep11MenuState.barGroup, seg.name.split(" ")[0], x + 45, 632, { anchor: "middle", size: 20 });
    return { rect: ctx.el("rect", { x, y: 600 - h, width: 90, height: h, rx: 8, style: `fill: var(--tone-${seg.tone})` }, ep11MenuState.barGroup) };
  });
  ep11MenuState.gaugeGroup = ctx.el("g", { style: "opacity: 0" });
  ep11MenuState.gauges = [["Premium", "premium"], ["Volume", "plan"], ["Loss ratio", "claims"]].map(([label, tone], i) => {
    const g = ep11Gauge(ctx, ep11MenuState.gaugeGroup, { cx: 820 + i * 290, cy: 560, r: 100, label, min: 0, max: 1, tone });
    g.set(0.5, "");
    return g;
  });
}

/** Raise some segment bars by a share of their height. */
async function ep11MenuRaise(ctx, keys) {
  await Promise.all(ep11MenuState.bars.filter((_, i) => keys.includes(i)).map(async (b) => {
    await ctx.animate(b.rect, [{ transform: "scaleY(1)" }, { transform: "scaleY(1.12)" }], { duration: 600, easing: "ease-out" });
    b.rect.style.transform = "scaleY(1.12)";
  }));
}

/** Episode 11, scene 2. */
export const ep11Scene2 = {
  id: "ep11-s2",
  title: "The lever menu",
  kind: "film",
  setup: ep11MenuSetup,
  beats: [
    {
      caption: "The menu is long: base rate, segment relativities, underwriting rules, discounts, prices of optional extra covers, excess structures, marketing, channel terms and claims initiatives.",
      run: async (ctx) => { for (const l of ep11MenuState.levers) await sceneFadeIn(ctx, l.group, 180); },
      more: "Price levers (base rate, relativities, discounts, the prices of optional extra covers) go through pricing. Underwriting rules decide who is accepted and on what terms. Excess structures change what the customer pays towards a claim. Marketing and channel terms change who arrives and at what cost. Claims initiatives, with the claims team, change what each claim costs.",
    },
    {
      caption: "A base rate moves every segment's price at once. A relativity moves one segment. Pick the narrowest lever that reaches the problem.",
      run: async (ctx) => {
        for (const b of ep11MenuState.bars) b.rect.style.transformOrigin = "0px 600px";
        await sceneFadeIn(ctx, ep11MenuState.barGroup, 400);
        await ep11MenuState.levers[0].pull(ctx);
        await ep11MenuRaise(ctx, [0, 1, 2, 3]);
        await ctx.wait(500);
        for (const b of ep11MenuState.bars) { ep11Still(b.rect); b.rect.style.transform = "scaleY(1)"; }
        ep11Still(ep11MenuState.levers[0].knob);
        ep11MenuState.levers[0].knob.style.transform = "translateY(0px)";
        await ctx.wait(300);
        await ep11MenuState.levers[1].pull(ctx);
        await ep11MenuRaise(ctx, [0]);
      },
      more: "The base rate is the starting price every customer's price is built from, as in the pricing course. Raising it raises every segment. A relativity is one segment's factor against that base: raising young drivers' relativity moves only their price. If only young drivers are short of margin, raising everyone overcharges the segments that are fine and may lose good customers.",
    },
    {
      caption: "Every lever moves three gauges: premium, volume and loss ratio. They rarely all move the way you want.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11MenuState.gaugeGroup, 400);
        const [p, v, l] = ep11MenuState.gauges;
        await Promise.all([p.move(ctx, 0.75, "up"), v.move(ctx, 0.25, "down"), l.move(ctx, 0.3, "down")]);
      },
    },
  ],
};

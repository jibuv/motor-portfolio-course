/**
 * scenes_test.js — Episode 11, scene 6: measuring. A before-and-after comparison that cannot
 * separate the price from the season and a rival; then a control group, made by splitting quotes
 * at random, and the price test (A/B test) with its fairness condition.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbNum, tbPct, tbArrow } from "../shared/tiny_book_draw.js";
import { ep11Backdrop, ep11Tag } from "./ep11_world.js";

const ep11Ba = bibleFigures.ep11.before_after;
const ep11Rate = bibleFigures.ep11.impact.rate_pct;
const ep11BaScale = 70;
const ep11TestState = { bars: null, causes: null, dots: [], buckets: null, rule: null };

/** Scene 6 picture: two conversion bars, the two rival causes, a quote stream and two buckets. */
function ep11TestSetup(ctx) {
  ep11Backdrop(ctx);
  ep11TestState.bars = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep11TestState.bars, "Young-driver conversion", 80, 100, { size: 26, tone: "young" });
  [["August", ep11Ba.before_pct, 140], ["September", ep11Ba.after_pct, 340]].forEach(([label, v, x]) => {
    const h = v * ep11BaScale;
    ctx.el("rect", { x, y: 430 - h, width: 140, height: h, rx: 10, style: "fill: var(--tone-young)" }, ep11TestState.bars);
    sceneText(ctx, ep11TestState.bars, tbPct(v, 2), x + 70, 418 - h, { anchor: "middle", size: 28 });
    sceneText(ctx, ep11TestState.bars, label, x + 70, 466, { anchor: "middle", size: 24 });
  });
  ep11TestState.causes = ctx.el("g", { style: "opacity: 0" });
  ep11Tag(ctx, ep11TestState.causes, `Septembers: ${tbNum(ep11Ba.usual_september_pts, 2)} points`, 330, 540, { size: 26, tone: "plan" });
  ep11Tag(ctx, ep11TestState.causes, "A rival cut prices", 330, 615, { size: 26, tone: "claims" });
  ep11TestState.buckets = ctx.el("g", { style: "opacity: 0" });
  for (const [label, x, tone] of [["Control group: today's price", 760, "teal"], [`Treated group: +${ep11Rate}%`, 1180, "plum"]]) {
    ctx.el("rect", { x, y: 380, width: 360, height: 200, rx: 20, style: `fill: rgba(255,255,255,0.05); stroke: var(--colour-${tone}); stroke-width: 4` }, ep11TestState.buckets);
    sceneText(ctx, ep11TestState.buckets, label, x + 180, 620, { anchor: "middle", size: 24 }).style.fill = `var(--colour-${tone})`;
  }
  sceneText(ctx, ep11TestState.buckets, "Quotes", 1120, 150, { anchor: "middle", size: 26 });
  tbArrow(ctx, ep11TestState.buckets, 1080, 175, 950, 360, "plan");
  tbArrow(ctx, ep11TestState.buckets, 1160, 175, 1340, 360, "plan");
  ep11TestState.dots = Array.from({ length: 16 }, (_, i) => ctx.el("circle", { cx: 1120, cy: 190, r: 12,
    style: `fill: var(--colour-${i % 2 === 0 ? "teal" : "plum"}); opacity: 0` }));
  ep11TestState.rule = ctx.el("g", { style: "opacity: 0" });
  ep11Tag(ctx, ep11TestState.rule, "Within the rules · agreed with compliance · fair to all", 1000, 85, { size: 24, tone: "plan" });
}

/** Rain the quote dots into the two buckets, alternately (a random split, shown evenly). */
async function ep11TestRain(ctx) {
  await Promise.all(ep11TestState.dots.map(async (dot, i) => {
    const left = i % 2 === 0;
    const k = Math.floor(i / 2);
    const tx = (left ? 820 + (k % 4) * 80 : 1240 + (k % 4) * 80) - 1120;
    const ty = 440 + Math.floor(k / 4) * 70 - 190;
    await ctx.animate(dot, [{ opacity: 0, transform: "translate(0px, 0px)" }, { opacity: 1, transform: `translate(${tx}px, ${ty}px)` }],
      { duration: 700, delay: i * 90, easing: "ease-in" });
    dot.style.opacity = "1";
    dot.style.transform = `translate(${tx}px, ${ty}px)`;
  }));
}

/** Episode 11, scene 6. */
export const ep11Scene6 = {
  id: "ep11-s6",
  title: "Before and after",
  kind: "film",
  setup: ep11TestSetup,
  beats: [
    {
      caption: `Measuring comes last. A before-and-after look is tempting: young-driver conversion fell from ${tbPct(ep11Ba.before_pct, 2)} in August to ${tbPct(ep11Ba.after_pct, 2)} in September.`,
      run: (ctx) => sceneFadeIn(ctx, ep11TestState.bars, 600),
    },
    {
      caption: `But Septembers usually run ${tbNum(-ep11Ba.usual_september_pts, 2)} points lower, and a rival cut prices that same week. How much of the ${tbNum(-ep11Ba.gap_pts, 2)} was your price? Nobody can tell.`,
      run: (ctx) => sceneFadeIn(ctx, ep11TestState.causes, 600),
      more: `The fall is ${tbPct(ep11Ba.before_pct, 2)} − ${tbPct(ep11Ba.after_pct, 2)} = ${tbNum(-ep11Ba.gap_pts, 2)} points. Seasonality (Episode 4) would explain ${tbNum(-ep11Ba.usual_september_pts, 2)} of it in a normal year, leaving ${tbNum(-ep11Ba.left_unexplained_pts, 2)}; but the rival's cut also landed that week, and nobody knows its size. Three causes, one number: a before-and-after comparison cannot pull them apart. Changing several levers at once makes it worse.`,
    },
    {
      caption: `A control group fixes this. Quotes are split at random: the control group keeps today's price, the treated group pays +${ep11Rate}%. Season and rivals hit both alike.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep11TestState.buckets, 400); await ep11TestRain(ctx); },
      more: "Random means each quote has the same chance of going either way, like a coin toss, so the two groups contain the same mix of customers, the same week, the same rivals and the same weather. The only systematic difference left is the price. Any gap in conversion between them is the price's effect, plus chance; the next scene measures the chance.",
    },
    {
      caption: "This is a price test, often called an A/B test. Run one only where the rules allow, agreed with compliance: every customer must still be treated fairly.",
      run: (ctx) => sceneFadeIn(ctx, ep11TestState.rule, 500),
      more: "Some markets restrict charging different prices to similar customers for testing, and every market expects customers to be treated fairly. A test is agreed in advance with compliance: its size, its length, which customers, how the price difference is limited, and when it stops. A test that breaches the rules is never worth what it teaches.",
    },
  ],
};

/**
 * scenes_change.js — Episode 11, scene 5 and decision 1: the rating engine, change control
 * (request, build, test quotes, go live) and roll-back; then week one after go-live, when
 * young-driver new sales fall far more than the impact assessment said.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbArrow } from "../shared/tiny_book_draw.js";
import { ep11Backdrop } from "./ep11_world.js";

const ep11Imp = bibleFigures.ep11.impact;
const ep11Slip = bibleFigures.ep11.slip;
const ep11ChangeState = { engine: null, steps: [], quotes: null, versions: null, switchKnob: null };
const ep11ChangeSteps = ["Request", "Build", "Test quotes", "Go live"];

/** Scene 5 picture: the engine box, four pipeline steps, a test-quote card, two versions. */
function ep11ChangeSetup(ctx) {
  ep11Backdrop(ctx);
  ep11ChangeState.engine = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep11ChangeState.engine, "age 19, small hatchback, city", 80, 140, { size: 24, cls: "scene-note" });
  tbArrow(ctx, ep11ChangeState.engine, 440, 132, 560, 132, "plan");
  ctx.el("rect", { x: 580, y: 80, width: 420, height: 104, rx: 18, style: "fill: #333A45; stroke: var(--colour-amber); stroke-width: 4" }, ep11ChangeState.engine);
  sceneText(ctx, ep11ChangeState.engine, "Rating engine", 790, 144, { anchor: "middle", size: 34 });
  tbArrow(ctx, ep11ChangeState.engine, 1020, 132, 1140, 132, "plan");
  sceneText(ctx, ep11ChangeState.engine, `price ${tbMoney(ep11Imp.base.premium)}`, 1160, 142, { size: 30, tone: "premium" });
  ep11ChangeState.steps = ep11ChangeSteps.map((name, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const plate = ctx.el("rect", { x: 80 + i * 370, y: 250, width: 320, height: 70, rx: 35, style: "fill: #333A45; stroke: var(--colour-teal); stroke-width: 3" }, g);
    sceneText(ctx, g, name, 240 + i * 370, 296, { anchor: "middle", size: 28 });
    if (i < 3) tbArrow(ctx, g, 404 + i * 370, 285, 446 + i * 370, 285, "plan");
    return { g, plate };
  });
  ep11ChangeState.quotes = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 80, y: 370, width: 660, height: 260, rx: 18, style: "fill: rgba(255,255,255,0.06); stroke: rgba(251,241,220,0.3); stroke-width: 2" }, ep11ChangeState.quotes);
  const seg = bibleFigures.tiny_book.segments;
  [["Test customer", "Before", "After", "Check"], ["Young driver", tbMoney(ep11Imp.base.premium), tbMoney(ep11Imp.premium), `+${ep11Imp.rate_pct}% ✓`],
    ["Mature driver", tbMoney(seg.mature.premium), tbMoney(seg.mature.premium), "same ✓"], ["Family", tbMoney(seg.families.premium), tbMoney(seg.families.premium), "same ✓"]].forEach((row, r) => {
    row.forEach((cell, c) => sceneText(ctx, ep11ChangeState.quotes, cell, [110, 360, 490, 620][c], 420 + r * 60, { size: 26, tone: r === 0 ? "plan" : c === 3 ? "profit" : undefined }));
  });
  ep11ChangeState.versions = ctx.el("g", { style: "opacity: 0" });
  for (const [label, x, tone] of [["Old version", 860, "plan"], ["New version", 1220, "young"]]) {
    ctx.el("rect", { x, y: 420, width: 300, height: 110, rx: 18, style: `fill: rgba(255,255,255,0.06); stroke: var(--tone-${tone}); stroke-width: 3` }, ep11ChangeState.versions);
    sceneText(ctx, ep11ChangeState.versions, label, x + 150, 485, { anchor: "middle", size: 28, tone });
  }
  ctx.el("rect", { x: 1000, y: 570, width: 240, height: 44, rx: 22, style: "fill: rgba(255,255,255,0.12)" }, ep11ChangeState.versions);
  ep11ChangeState.switchKnob = ctx.el("circle", { cx: 1210, cy: 592, r: 26, style: "fill: var(--colour-amber)" }, ep11ChangeState.versions);
  sceneText(ctx, ep11ChangeState.versions, "live", 1120, 660, { anchor: "middle", size: 22, cls: "scene-note" });
}

/** Episode 11, scene 5. */
export const ep11Scene5 = {
  id: "ep11-s5",
  title: "Change control",
  kind: "film",
  setup: ep11ChangeSetup,
  beats: [
    {
      caption: "The rating engine is the system that turns a customer's details into a price. Every quote, new or renewal, runs through it.",
      run: (ctx) => sceneFadeIn(ctx, ep11ChangeState.engine, 600),
    },
    {
      caption: "Change control is the routine for changing it safely: the request is written, pricing builds it, test quotes check sample customers, then it goes live on a set date.",
      run: async (ctx) => {
        for (const st of ep11ChangeState.steps) { await sceneFadeIn(ctx, st.g, 260); st.plate.style.fill = "#2E5F66"; }
        await sceneFadeIn(ctx, ep11ChangeState.quotes, 500);
      },
      more: `Test quotes are sample customers priced on the old and the new version side by side. Each should move exactly as intended: young drivers up ${ep11Imp.rate_pct}%, everyone else unchanged. A different person from the one who built the change checks them. The change, the test results and the approval are recorded with the date, so anyone can see later what changed and why.`,
    },
    {
      caption: "Keep the old version ready. Roll-back means switching straight back to it if the new one misbehaves, then fixing calmly.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11ChangeState.versions, 400);
        await ctx.animate(ep11ChangeState.switchKnob, [{ transform: "translateX(0px)" }, { transform: "translateX(-180px)" }], { duration: 700, easing: "ease-in-out" });
        ep11ChangeState.switchKnob.style.transform = "translateX(-180px)";
      },
    },
  ],
};

const ep11D1Options = [
  { id: "check", label: "Check live quotes; roll back if wrong", x: 200, y: 400, width: 1200, height: 76 },
  { id: "cut", label: "Cut young-driver prices to win sales back", x: 200, y: 490, width: 1200, height: 76 },
  { id: "wait", label: "Wait for the month-end figures", x: 200, y: 580, width: 1200, height: 76 },
];
const ep11D1Hints = {
  cut: "A price cut answers a market problem. Rivals have not moved: suspect the change itself first.",
  wait: "Every day at the wrong price loses customers. A fall this far outside the estimate needs checking now.",
};
const ep11D1State = { bars: [], group: null, reveal: null };

/** Decision 1 picture: expected and seen change in young-driver new sales, plus two flat signs. */
function ep11D1Setup(ctx) {
  ep11Backdrop(ctx);
  sceneText(ctx, ctx.root, "Young-driver new sales, week one", 80, 100, { size: 28, tone: "young" });
  ep11D1State.bars = [["Expected", ep11Slip.expected_change_pct, "plan"], ["Seen", ep11Slip.seen_change_pct, "young"]].map(([label, pct, tone], i) => {
    const y = 140 + i * 80;
    sceneText(ctx, ctx.root, label, 80, y + 38, { size: 26 });
    const w = (-pct / 100) * 700;
    ctx.el("rect", { x: 260, y, width: w, height: 52, rx: 8, style: `fill: var(--tone-${tone})` });
    return sceneText(ctx, ctx.root, tbPct(pct), 280 + w, y + 38, { size: 28, tone });
  });
  sceneText(ctx, ctx.root, "Other segments' sales: normal  ·  Rivals' prices: unchanged", 80, 350, { size: 26, cls: "scene-note" });
  ep11D1State.group = ctx.el("g", {});
  ep11D1State.reveal = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep11D1State.reveal, `Live quote, young driver: ${tbMoney(ep11Imp.base.premium)} → ${tbMoney(ep11Imp.base.premium * ep11Slip.keyed_factor)}`, 80, 460, { size: 34, tone: "claims" });
  sceneText(ctx, ep11D1State.reveal, `Factor keyed as ${tbNum(ep11Slip.keyed_factor, 2)}, not ${tbNum(ep11Slip.intended_factor, 2)}`, 80, 530, { size: 34 });
  sceneText(ctx, ep11D1State.reveal, `${tbMoney(ep11Slip.new_before)} × ${tbNum(ep11Slip.keyed_nb_factor, 3)} = ${tbMoney(ep11Slip.seen_new)} new sales`, 80, 600, { size: 34, tone: "young" });
}

/** Ask until the learner checks the change before anything else. */
async function ep11D1Ask(ctx) {
  for (;;) {
    ep11D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep11D1State.group, prompt: "What do you do first?", options: ep11D1Options, answer: "check" });
    if (chosen === "check") return;
    ctx.hint(ep11D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 11, decision 1. */
export const ep11Decision1 = {
  id: "ep11-d1",
  title: "Week one",
  kind: "decision",
  setup: ep11D1Setup,
  beats: [
    {
      caption: `A week after go-live, young-driver new sales are down ${tbNum(-ep11Slip.seen_change_pct, 1)}%, against ${tbNum(-ep11Slip.expected_change_pct, 1)}% expected. Nothing else moved. What do you do first?`,
      run: (ctx) => ep11D1Ask(ctx),
    },
    {
      caption: `Live quotes show +${tbNum((ep11Slip.keyed_factor - 1) * 100, 0)}%, not +${ep11Imp.rate_pct}%: the factor was keyed as ${tbNum(ep11Slip.keyed_factor, 2)}. Elasticity ${tbNum(ep11Imp.nb_elasticity, 0)} predicts just this fall. Roll back today, fix, retest, relaunch.`,
      run: async (ctx) => { ep11D1State.group.replaceChildren(); await sceneFadeIn(ctx, ep11D1State.reveal, 600); },
      more: `With the factor at ${tbNum(ep11Slip.keyed_factor, 2)}, new sales move by ${tbNum(ep11Slip.keyed_factor, 2)} to the power ${tbNum(ep11Imp.nb_elasticity, 0)} = 1 ÷ ${tbNum(ep11Slip.keyed_factor ** 3, 3)} = ${tbNum(ep11Slip.keyed_nb_factor, 3)}: ${tbMoney(ep11Slip.new_before)} × ${tbNum(ep11Slip.keyed_nb_factor, 3)} = ${tbMoney(ep11Slip.seen_new)}, a fall of ${tbNum(-ep11Slip.seen_change_pct, 1)}%. The impact assessment expected ${tbMoney(ep11Slip.expected_new)} (${tbNum(ep11Slip.expected_change_pct, 1)}%). Because the expected figure was written down, the gap stood out in a week. Test quotes in live after go-live would have caught it on day one.`,
    },
  ],
};

/**
 * scenes_scenario.js — Episode 12, scene 3 and decision 1: three scenarios set against the base
 * plan, a sensitivity the learner drives (claims inflation from 6% to 16%), and a request to
 * plan on an optimistic inflation assumption.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { ep12Backdrop, ep12Tag } from "./ep12_world.js";

const ep12Sc = bibleFigures.ep12.scenarios;
const ep12Sens = bibleFigures.ep12.sensitivity;
const ep12Pl = bibleFigures.ep12.plan;
const ep12ScUnit = 520 / 470000;
const ep12Infl = bibleFigures.ep12.inflation_pct;
const ep12Opt = bibleFigures.ep12.optimistic_inflation_pct;
const ep12Lo = ep12Sens.rows[0].inflation_pct;
const ep12Hi = ep12Sens.rows[ep12Sens.rows.length - 1].inflation_pct;
const ep12Notes = [`${tbNum(ep12Infl, 0)}% inflation, ${tbNum(bibleFigures.scenarios.price_walk.rate_pct, 0)}% rate`, `${ep12Sc[1].inflation_pct}% inflation`,
  `rate held at ${ep12Sc[2].rate_pct}%`, `a storm adds ${tbMoney(ep12Sc[3].storm)}`];
const ep12SensRow = (i) => ep12Sens.rows.find((r) => r.inflation_pct === i);
const ep12ScState = { rows: [], bars: [], sens: null, sensBar: null, sensValue: null, sensLr: null, slider: null };

/** Put the sensitivity bar at one inflation assumption. */
function ep12SensShow(i) {
  const row = ep12SensRow(i);
  const h = row.result * (330 / 470000);
  if (typeof ep12ScState.sensBar.getAnimations === "function") for (const a of ep12ScState.sensBar.getAnimations()) a.cancel();
  ep12ScState.sensBar.setAttribute("y", 500 - h);
  ep12ScState.sensBar.setAttribute("height", h);
  ep12ScState.sensValue.setAttribute("y", 488 - h);
  ep12ScState.sensValue.textContent = tbMoney(row.result);
  ep12ScState.sensLr.textContent = `loss ratio ${tbPct(row.loss_ratio_pct)}`;
}

/** Scene 3: four scenario rows, and the sensitivity column with its slider track. */
function ep12ScSetup(ctx) {
  ep12Backdrop(ctx);
  ep12ScState.rows = ep12Sc.map((row, i) => {
    const y = 120 + i * 92;
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, row.name, 80, y + 26, { size: 28, tone: i === 0 ? "plan" : undefined });
    sceneText(ctx, g, ep12Notes[i], 80, y + 56, { size: 20, cls: "scene-note" });
    const bar = ctx.el("g", { style: "opacity: 0" }, g);
    ctx.el("rect", { x: 420, y, width: row.result * ep12ScUnit, height: 50, rx: 8, style: `fill: var(--tone-${i === 0 ? "plan" : "claims"})` }, bar);
    sceneText(ctx, bar, `${tbMoney(row.result)}  ·  ${tbPct(row.loss_ratio_pct)}`, 436 + row.result * ep12ScUnit, y + 35, { size: 26 });
    return g;
  });
  ep12ScState.bars = ep12ScState.rows.map((g) => g.lastChild);
  ep12ScState.sens = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep12ScState.sens, "Result", 1400, 120, { anchor: "middle", size: 26, tone: "profit" });
  ctx.el("line", { x1: 1310, y1: 500, x2: 1490, y2: 500, class: "tb-axis" }, ep12ScState.sens);
  ep12ScState.sensBar = ctx.el("rect", { x: 1345, y: 500, width: 110, height: 0, rx: 8, style: "fill: var(--tone-profit)" }, ep12ScState.sens);
  ep12ScState.sensValue = sceneText(ctx, ep12ScState.sens, "", 1400, 490, { anchor: "middle", size: 26, tone: "profit" });
  ep12ScState.sensLr = sceneText(ctx, ep12ScState.sens, "", 1400, 540, { anchor: "middle", size: 22, cls: "scene-note" });
  sceneText(ctx, ep12ScState.sens, "Claims inflation", 80, 600, { size: 26, tone: "claims" });
  ep12ScState.slider = ctx.el("g", {});
  ep12SensShow(ep12Infl);
}

/** Episode 12, scene 3. */
export const ep12Scene3 = {
  id: "ep12-s3",
  title: "Scenarios and sensitivity",
  kind: "film",
  setup: ep12ScSetup,
  beats: [
    {
      caption: "A scenario is a different, stated story for the year. Three are worth planning for: an inflation shock, a price war and a weather year.",
      run: async (ctx) => {
        for (const g of ep12ScState.rows) await sceneFadeIn(ctx, g, 300);
        await sceneFadeIn(ctx, ep12ScState.bars[0], 400);
      },
      more: "A scenario changes one or two assumptions to tell a coherent story: claims inflation jumps; a rival starts a price war and you hold your prices down to keep customers; a winter storm hits. Each is written down with its assumptions, so the plan shows not just one number but how far the year could move, and what you would do about it.",
    },
    {
      caption: `Inflation at ${ep12Sc[1].inflation_pct}%: ${tbMoney(ep12Sc[1].result)}. Rate held at ${ep12Sc[2].rate_pct}% in a price war: ${tbMoney(ep12Sc[2].result)}. One storm: ${tbMoney(ep12Sc[3].result)}. Each roughly halves the plan.`,
      run: async (ctx) => { for (const b of ep12ScState.bars.slice(1)) await sceneFadeIn(ctx, b, 450); },
      more: [
        `Inflation shock: loss cost ${tbNum(ep12Pl.loss_cost_now, 2)} × ${tbNum(ep12Sc[1].inflation_factor, 2)} = ${tbNum(ep12Sc[1].loss_cost_vy, 2)}; claims ${tbMoney(ep12Pl.exposure)} × ${tbNum(ep12Sc[1].loss_cost_vy, 2)} = ${tbMoney(ep12Sc[1].claims)}; result ${tbMoney(ep12Sc[1].result)}.`,
        `Price war: premium per vehicle-year stays ${tbNum(ep12Sc[2].premium_vy, 2)}, so premium is ${tbMoney(ep12Pl.exposure)} × ${tbNum(ep12Sc[2].premium_vy, 2)} = ${tbMoney(ep12Sc[2].premium)} against unchanged claims; result ${tbMoney(ep12Sc[2].result)}.`,
        `Weather year: claims ${tbMoney(ep12Pl.claims)} + ${tbMoney(ep12Sc[3].storm)} = ${tbMoney(ep12Sc[3].claims)}; result ${tbMoney(ep12Pl.result)} − ${tbMoney(ep12Sc[3].storm)} = ${tbMoney(ep12Sc[3].result)}.`,
      ].join("\n\n"),
    },
    {
      caption: `A sensitivity moves one assumption and watches the result. Drag claims inflation from ${ep12Lo}% to ${ep12Hi}% and watch the result and loss ratio respond.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep12ScState.sens, 400);
        const stops = ep12Sens.rows.map((r) => ({ value: r.inflation_pct, label: r.inflation_pct % 2 === 0 ? `${r.inflation_pct}%` : "" }));
        await ctx.ask({ type: "slider", root: ep12ScState.slider, prompt: "Claims inflation", x1: 420, x2: 1200, y: 590, min: ep12Lo, max: ep12Hi, step: 1, value: ep12Infl,
          stops, format: (v) => `${v}%`, onChange: (v) => ep12SensShow(v), until: (v, seen) => seen.has(ep12Lo) && seen.has(ep12Hi), answer: ep12Infl });
      },
      more: `Each step of the slider rebuilds the plan with a different claims inflation: loss cost ${tbNum(ep12Pl.loss_cost_now, 2)} × (1 + inflation), claims = ${tbMoney(ep12Pl.exposure)} × that, and the result = premium − 30% costs − claims. Premium does not move, because the rate plan is unchanged. At ${ep12Lo}% the result is ${tbMoney(ep12SensRow(ep12Lo).result)}; at ${ep12Hi}%, ${tbMoney(ep12SensRow(ep12Hi).result)}.`,
    },
    {
      caption: `Each point of claims inflation is worth about ${tbMoney(ep12Sens.per_point)} of result. Watch that number whenever pricing revises its trend.`,
      run: async (ctx) => {
        ep12ScState.slider.replaceChildren();
        ctx.el("line", { x1: 420, y1: 590, x2: 1200, y2: 590, style: "stroke: var(--colour-paper); stroke-width: 6; opacity: 0.55; stroke-linecap: round" }, ep12ScState.slider);
        for (const r of ep12Sens.rows.filter((row) => row.inflation_pct % 2 === 0)) {
          sceneText(ctx, ep12ScState.slider, `${r.inflation_pct}%`, 420 + ((r.inflation_pct - ep12Lo) / (ep12Hi - ep12Lo)) * 780, 638, { anchor: "middle", size: 24 });
        }
        ctx.el("circle", { cx: 420 + ((ep12Infl - ep12Lo) / (ep12Hi - ep12Lo)) * 780, cy: 590, r: 22, style: "fill: var(--colour-amber)" }, ep12ScState.slider);
        ep12SensShow(ep12Infl);
        await ctx.wait(300);
      },
    },
  ],
};

const ep12D1Options = [
  { id: "six", label: `Use ${ep12Opt}%: a higher target motivates`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "keep", label: `Keep ${ep12Infl}%; show ${ep12Opt}% as a sensitivity`, x: 200, y: 490, width: 1200, height: 76 },
  { id: "eight", label: `Split the difference: use ${(ep12Infl + ep12Opt) / 2}%`, x: 200, y: 580, width: 1200, height: 76 },
];
const ep12D1Hints = {
  six: "A plan built on hope is missed by spring, and every month's variance then blames the book for the plan's mistake.",
  eight: "Halfway between the evidence and a wish is still partly a wish. Use pricing's trend; show the others beside it.",
};
const ep12D1State = { group: null };

/** Ask until the learner keeps the evidence-based assumption. */
async function ep12D1Ask(ctx) {
  for (;;) {
    ep12D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep12D1State.group, prompt: "Which inflation goes in the plan?", options: ep12D1Options, answer: "keep" });
    if (chosen === "keep") return;
    ctx.hint(ep12D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 12, decision 1. */
export const ep12Decision1 = {
  id: "ep12-d1",
  title: "A kinder number",
  kind: "decision",
  setup: (ctx) => {
    ep12Backdrop(ctx);
    sceneText(ctx, ctx.root, `Finance: "Could the plan use ${ep12Opt}% inflation? It looks much better."`, 800, 130, { anchor: "middle", size: 32 });
    ep12Tag(ctx, ctx.root, `${ep12Infl}% (pricing's trend): ${tbMoney(ep12SensRow(ep12Infl).result)}`, 480, 250, { size: 28, tone: "plan" });
    ep12Tag(ctx, ctx.root, `${ep12Opt}%: ${tbMoney(ep12SensRow(ep12Opt).result)}`, 1150, 250, { size: 28, tone: "profit" });
    ep12D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Pricing's claims trend is ${ep12Infl}%. Finance would like ${ep12Opt}%, which lifts the planned result to ${tbMoney(ep12SensRow(ep12Opt).result)}. Which inflation goes in the plan?`,
      run: (ctx) => ep12D1Ask(ctx),
    },
    {
      caption: "Plans built on optimistic rate or inflation fail quietly: later variances blame the book. Plan on the evidence, and show the hopeful case beside it.",
      run: async (ctx) => { ep12D1State.group.replaceChildren(); await ctx.wait(400); },
      more: `If the plan assumes ${ep12Opt}% and inflation runs at ${ep12Infl}%, the year falls about ${ep12Infl - ep12Opt} × ${tbMoney(ep12Sens.per_point)} = ${tbMoney((ep12Infl - ep12Opt) * ep12Sens.per_point)} short of plan through no fault of anyone running the book, and every monthly variance repeats the mistake. The honest plan uses pricing's evidence and shows the sensitivity beside it, so everyone sees both the target and the range around it.`,
    },
  ],
};

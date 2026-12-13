/**
 * scenes_close.js — Episode 16, scenes 5 and 6: the portfolio manager's checklist (ten questions
 * and a triage into act, watch and plan ahead) and a personal operating rhythm (weekly, monthly,
 * quarterly, yearly) with the place where each ticket is caught.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { ep16Backdrop, ep16Chip } from "./ep16_world.js";

const ep16CkQuestions = ["Where is the growth coming from?", "Is rate ahead of the claims trend?", "Has the mix moved?", "Is this inside the noise?",
  "Is the year flattered by old claims?", "Does matching pay at break-even?", "When were rules and loadings reviewed?", "Do partner terms pay for value?",
  "Are renewals fair against new business?", "Are plan assumptions tested?"];
const ep16CkState = { rows: [], ticks: [], foot: null, lanes: [], chips: [] };
const ep16CkFig = bibleFigures.ep16;

/** Scene 5: ten question rows with empty boxes, and the three triage lanes hidden. */
function ep16CheckSetup(ctx) {
  ep16Backdrop(ctx);
  ep16CkState.ticks = [];
  ep16CkState.rows = ep16CkQuestions.map((q, i) => {
    const x = 70 + Math.floor(i / 5) * 780;
    const y = 120 + (i % 5) * 98;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y, width: 54, height: 54, rx: 10, style: "fill: none; stroke: var(--colour-amber); stroke-width: 4" }, g);
    sceneText(ctx, g, q, x + 80, y + 38, { size: 28 });
    const tick = ctx.el("polyline", { points: `${x + 10},${y + 28} ${x + 24},${y + 42} ${x + 46},${y + 12}`, style: "fill: none; stroke: var(--colour-lime-gold); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; opacity: 0" }, g);
    ep16CkState.ticks.push(tick);
    return g;
  });
  ep16CkState.foot = sceneText(ctx, ctx.root, "and look up: electric vehicles, data, weather, ownership", 800, 640, { anchor: "middle", size: 28, tone: "change" });
  ep16CkState.foot.style.opacity = "0";
  const lanes = [["Act now", "profit", [`Rate gap ${tbNum(bibleFigures.scenarios.rate_adequacy.gap_pct, 2)}%`, `Young share ${tbPct(bibleFigures.ep06.blend.rows[0].share_after_pct)} of premium`,
    `Partner value ${tbMoney(ep16CkFig.partner.value)} v ${tbMoney(ep16CkFig.partner.typical_value)}`]],
  ["Watch", "plan", [`${bibleFigures.scenarios.noise.high_month} claims = ${tbNum(bibleFigures.scenarios.noise.high_month_sds, 2)} sd`, "Rival's 5% cut: hold", `Calendar ${tbPct(bibleFigures.ep02.years.calendar_lr_pct)} v ${tbPct(bibleFigures.ep02.years.this_ay_lr_pct)}`]],
  ["Plan ahead", "change", ["Electric vehicle claim costs", `A storm year: −${tbMoney(bibleFigures.ep12.scenarios[3].storm)}`, "Pay-as-you-drive mix"]]];
  ep16CkState.chips = [];
  ep16CkState.lanes = lanes.map(([name, tone, items], i) => {
    const x = 70 + i * 510;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y: 130, width: 460, height: 430, rx: 18, class: "tb-panel", style: `stroke: var(--tone-${tone})` }, g);
    sceneText(ctx, g, name, x + 230, 190, { anchor: "middle", size: 36, tone });
    items.forEach((t, k) => {
      const chip = ep16Chip(ctx, ctx.root, t, { x: x + 25, y: 240 + k * 100, w: 410, h: 62, tone, size: 23 });
      chip.style.opacity = "0";
      ep16CkState.chips.push(chip);
    });
    return g;
  });
}

/** Episode 16, scene 5. */
export const ep16Scene5 = {
  id: "ep16-s5",
  title: "The portfolio checklist",
  kind: "film",
  setup: ep16CheckSetup,
  beats: [
    {
      caption: "The portfolio checklist: one question for each ticket, and a look at what is changing. Run it before you act, and tick each one honestly.",
      run: async (ctx) => {
        for (const g of ep16CkState.rows) await sceneFadeIn(ctx, g, 200);
        await sceneFadeIn(ctx, ep16CkState.foot, 300);
        for (const t of ep16CkState.ticks) await sceneFadeIn(ctx, t, 160);
      },
    },
    {
      caption: "Do not wait for certainty, and do not act on everything at once. Act where a cause is measured, watch what sits inside the noise, plan for what is structural.",
      run: async (ctx) => {
        await Promise.all([...ep16CkState.rows, ep16CkState.foot].map((n) => sceneFadeOut(ctx, n, 300)));
        for (const l of ep16CkState.lanes) await sceneFadeIn(ctx, l, 250);
        for (const c of ep16CkState.chips) await sceneFadeIn(ctx, c, 250);
      },
      more: "Waiting for certainty means every month is another month of loss. Acting on everything means you cannot tell which change worked (episode 11's change control). So sort what the checklist finds: act where the cause is measured and the money matters, watch what sits inside the noise bands, and plan ahead for slow structural change such as electric vehicles, data and weather.",
    },
  ],
};

const ep16Rows = [["Weekly", "plan", "Trading call: sales, rank, claim counts", 52, "catches: volume, matching"],
  ["Monthly", "premium", "MI pack, control charts, triggers", 12, "catches: noise, mix drift"],
  ["Quarterly", "profit", "Reforecast, test read-outs, partner scorecards", 4, "catches: rate gap, plans, partners"],
  ["Yearly", "claims", "Plan, reinsurance renewal, committee papers", 1, "catches: rules, renewals, prior years"]];
const ep16RhState = { rows: [], ticks: [], chips: [] };

/** Scene 6: four rows, each with a label, what you do, a track of ticks and a hidden "catches" chip. */
function ep16RhythmSetup(ctx) {
  ep16Backdrop(ctx);
  ep16RhState.ticks = [];
  ep16RhState.chips = [];
  ep16RhState.rows = ep16Rows.map(([name, tone, what, n, catches], i) => {
    const y = 110 + i * 140;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: 60, y, width: 220, height: 52, rx: 26, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, name, 170, y + 37, { anchor: "middle", size: 30 }).style.fill = "#14232B";
    sceneText(ctx, g, what, 310, y + 38, { size: 27 });
    ctx.el("line", { x1: 310, y1: y + 86, x2: 1530, y2: y + 86, class: "tb-axis" }, g);
    const ticks = Array.from({ length: n }, (_, k) => {
      const x = n === 1 ? 1530 : 330 + (k * 1180) / (n - 1);
      return ctx.el("line", { x1: x, y1: y + 70, x2: x, y2: y + 102, style: `stroke: var(--tone-${tone}); stroke-width: ${n > 20 ? 3 : 6}; stroke-linecap: round; opacity: 0` }, g);
    });
    ep16RhState.ticks.push(ticks);
    const chip = ep16Chip(ctx, ctx.root, catches, { x: 1060, y, w: 480, h: 52, tone: "ticket", size: 22 });
    chip.style.opacity = "0";
    ep16RhState.chips.push(chip);
    return g;
  });
}

/** Show rows `from` to `to` and sweep a tick along each. */
async function ep16RhythmShow(ctx, from, to) {
  for (let i = from; i < to; i += 1) {
    await sceneFadeIn(ctx, ep16RhState.rows[i], 300);
    const ticks = ep16RhState.ticks[i];
    for (const t of ticks) {
      await ctx.animate(t, [{ opacity: 0 }, { opacity: 1 }], { duration: ticks.length > 20 ? 25 : 150 });
      t.style.opacity = "1";
    }
  }
}

/** Episode 16, scene 6. */
export const ep16Scene6 = {
  id: "ep16-s6",
  title: "Your operating rhythm",
  kind: "film",
  setup: ep16RhythmSetup,
  beats: [
    {
      caption: "An operating rhythm is your own calendar of reviews. Weekly: the trading call. Monthly: the MI pack, control charts and triggers.",
      run: (ctx) => ep16RhythmShow(ctx, 0, 2),
    },
    {
      caption: "Quarterly: the reforecast, test read-outs and partner scorecards. Yearly: the plan, the reinsurance renewal, committee papers and this checklist.",
      run: (ctx) => ep16RhythmShow(ctx, 2, 4),
    },
    {
      caption: "Put the checklist on the rhythm. Each ticket has a place where it is caught early, before it becomes a year.",
      run: async (ctx) => { for (const c of ep16RhState.chips) await sceneFadeIn(ctx, c, 300); },
    },
  ],
};

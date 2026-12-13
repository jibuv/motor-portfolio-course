/**
 * scenes_year.js — Episode 16, decision 2: re-diagnosing the Tiny Book's year. Four movements
 * (a loss ratio that keeps climbing, an average premium that rose with no price change, a noisy
 * month, a calendar year that looks better) are dragged onto their causes; then each measured
 * cause plays out. Pays off the plants of Episodes 2, 3, 5 and 6 (tickets 2, 3, 4 and 5).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbBars, tbStack } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep16Backdrop, ep16Head, ep16Eq, ep16Late } from "./ep16_world.js";

const ep16Ra = bibleFigures.scenarios.rate_adequacy;
const ep16Sq = bibleFigures.ep05.squeeze;
const ep16Bl = bibleFigures.ep06.blend;
const ep16N = bibleFigures.scenarios.noise;
const ep16Nc = bibleFigures.ep03.chart;
const ep16Y = bibleFigures.ep02.years;
const ep16RateGap = tbNum(ep16Ra.gap_pct, 2);
const ep16D2State = { cards: [], group: null, panel: null };

const ep16D2Cards = [
  ["Loss ratio", `${tbNum(ep16Ra.lr0_pct, 1)}% → ${tbNum(ep16Ra.lr1_pct, 1)}% → ${tbPct(ep16Ra.lr2_pct)}`, `with ${tbNum(bibleFigures.scenarios.price_walk.rate_pct, 0)}% rate taken`],
  ["Average premium", `${tbNum(ep16Bl.before.avg_premium, 2)} → ${tbNum(ep16Bl.after.avg_premium, 2)}`, `+${tbNum(ep16Bl.avg_premium_change_pct, 2)}%, no rate change`],
  ["Young-driver claims", `${ep16N.high_month} in one month`, `expected ${tbNum(ep16N.expected, 2)}`],
  ["Year result", `${tbPct(ep16Y.calendar_lr_pct)} calendar year`, `${tbPct(ep16Y.this_ay_lr_pct)} accident year`],
];
const ep16D2Items = [["rate", "Loss ratio"], ["mix", "Average premium"], ["noise", "Young claims"], ["prior", "Year result"]]
  .map(([id, label], i) => ({ id, label, x: 300, y: 380 + i * 78, width: 420, height: 64 }));
const ep16D2Targets = [["rate", "Rate behind claims inflation", "var(--colour-amber)"], ["mix", "Mix drift", "var(--colour-teal)"],
  ["noise", "Noise", "var(--colour-plum)"], ["prior", "Prior-year release", "var(--colour-lime-gold)"]]
  .map(([id, label, colour], i) => ({ id, label, colour, x: 760, y: 348 + i * 78, width: 760, height: 64 }));
const ep16D2Pairs = { rate: "rate", mix: "mix", noise: "noise", prior: "prior" };
const ep16D2Hints = {
  rate: "Rate was taken, yet the ratio still climbs: claims are growing faster than the price.",
  mix: "No price changed. The average moves because the blend of segments moved.",
  noise: `One month of claims against ${tbNum(ep16N.expected, 2)} expected: how many standard deviations is that?`,
  prior: "The year looks better than the accident year: last year's claims were released for less than reserved.",
};

/** Four evidence cards across the top, hidden. */
function ep16D2Setup(ctx) {
  ep16Backdrop(ctx);
  ep16Head(ctx, "TICKETS 2 to 5", "Four movements, four causes");
  ep16D2State.cards = ep16D2Cards.map(([title, line1, line2], i) => {
    const x = 42 + i * 385;
    const g = ctx.el("g", { style: "opacity: 0" });
    const rect = ctx.el("rect", { x, y: 100, width: 360, height: 220, rx: 18, class: "tb-panel" }, g);
    sceneText(ctx, g, title, x + 180, 150, { anchor: "middle", size: 28, tone: "plan" });
    sceneText(ctx, g, line1, x + 180, 214, { anchor: "middle", size: line1.length > 20 ? 25 : 30 });
    sceneText(ctx, g, line2, x + 180, 262, { anchor: "middle", size: 22, cls: "scene-note" });
    return { g, rect };
  });
  ep16D2State.group = ctx.el("g", {});
  ep16D2State.panel = ctx.el("g", {});
}

/** Light one card, dim the rest, and clear the lower panel. */
function ep16D2Focus(i) {
  ep16D2State.cards.forEach((c, k) => { c.rect.style.stroke = k === i ? "var(--colour-amber)" : "rgba(251,241,220,0.25)"; c.rect.style.strokeWidth = k === i ? "5" : "2"; });
  ep16D2State.panel.replaceChildren();
  return ep16D2State.panel;
}

/** Page 2: rate behind inflation. */
async function ep16D2Rate(ctx) {
  const p = ep16D2Focus(0);
  const bars = tbBars(ctx, p, { x: 200, y: 370, w: 640, h: 200, max: 80, bars: [
    { label: "Now", value: ep16Ra.lr0_pct, tone: "claims", text: tbPct(ep16Ra.lr0_pct) }, { label: "Year 1", value: ep16Ra.lr1_pct, tone: "claims", text: tbPct(ep16Ra.lr1_pct) },
    { label: "Year 2", value: ep16Ra.lr2_pct, tone: "claims", text: tbPct(ep16Ra.lr2_pct) }] });
  await bars.grow(900);
  const eq = ep16Eq(ctx, p, [tbNum(ep16Sq.rows[1].inflation_factor, 2), "÷", tbNum(bibleFigures.scenarios.price_walk.rate_factor, 2), "=", [tbNum(ep16Sq.gap_factor, 4), "plan"]], { x: 1180, y: 470, size: 46, prefix: "r" });
  sceneText(ctx, p, "claims inflation ÷ rate", 1180, 410, { anchor: "middle", size: 24, cls: "scene-note" });
  await formulaBuild(ctx, eq.drawing, eq.ids, { each: 350 });
  await ep16Late(ctx, sceneText(ctx, p, `a ${ep16RateGap}% gap`, 1180, 540, { anchor: "middle", size: 34, tone: "claims" }));
}

/** Page 3: mix drift. */
async function ep16D2Mix(ctx) {
  const p = ep16D2Focus(1);
  const stacks = [["before", 366], ["after", 522]].map(([k, y]) => tbStack(ctx, p, { x: 150, y, w: 900, h: 44,
    parts: ep16Bl.rows.map((r, i) => ({ label: r.name.split(" ")[0], value: r[`share_${k}_pct`], tone: ["young", "mature", "families", "prestige"][i], text: tbPct(r[`share_${k}_pct`]) })) }));
  sceneText(ctx, p, "Share of premium: before", 150, 350, { size: 22, cls: "scene-note" });
  sceneText(ctx, p, "after the young-driver growth", 150, 506, { size: 22, cls: "scene-note" });
  for (const s of stacks) await s.show(300);
  const lines = [["Average premium", 22, "scene-note"], [`${tbNum(ep16Bl.before.avg_premium, 2)} → ${tbNum(ep16Bl.after.avg_premium, 2)}`, 36, ""],
    [`× ${tbNum(ep16Bl.avg_premium_factor, 5)} = +${tbNum(ep16Bl.avg_premium_change_pct, 2)}%`, 30, "plan"], [`Loss ratio ${tbPct(ep16Bl.weighted_before_pct)} → ${tbPct(ep16Bl.weighted_after_pct)}`, 30, "claims"]];
  for (const [i, [t, size, tone]] of lines.entries()) {
    const node = sceneText(ctx, p, t, 1320, 420 + i * 62, { anchor: "middle", size, tone: tone && tone !== "scene-note" ? tone : undefined, cls: tone === "scene-note" ? "scene-note" : undefined });
    await ep16Late(ctx, node);
  }
}

/** Page 4: noise. */
async function ep16D2Noise(ctx) {
  const p = ep16D2Focus(2);
  const x = (v) => 200 + v * 34.3;
  ctx.el("rect", { x: x(ep16Nc.lower_2sd), y: 400, width: x(ep16Nc.upper_2sd) - x(ep16Nc.lower_2sd), height: 90, style: "fill: var(--tone-noise)" }, p);
  ctx.el("line", { class: "tb-axis", x1: 200, y1: 490, x2: 1400, y2: 490 }, p);
  for (let v = 0; v <= 35; v += 5) sceneText(ctx, p, String(v), x(v), 530, { anchor: "middle", size: 22 });
  ctx.el("line", { x1: x(ep16Nc.expected), y1: 390, x2: x(ep16Nc.expected), y2: 490, style: "stroke: var(--tone-plan); stroke-width: 4" }, p);
  sceneText(ctx, p, `expected ${tbNum(ep16Nc.expected, 2)}`, x(ep16Nc.expected), 376, { anchor: "middle", size: 24, tone: "plan" });
  sceneText(ctx, p, `${tbNum(ep16Nc.lower_2sd, 2)} to ${tbNum(ep16Nc.upper_2sd, 2)}: within 2 sd`, x(ep16Nc.expected), 580, { anchor: "middle", size: 24, cls: "scene-note" });
  const dot = ctx.el("circle", { cx: x(0), cy: 445, r: 18, style: "fill: var(--colour-ember)" }, p);
  await ctx.animate(dot, [{ cx: `${x(0)}px` }, { cx: `${x(ep16N.high_month)}px` }], { duration: 1400, easing: "ease-out" });
  dot.setAttribute("cx", x(ep16N.high_month));
  await ep16Late(ctx, sceneText(ctx, p, `${ep16N.high_month} claims = ${tbNum(ep16N.high_month_sds, 2)} sd`, x(ep16N.high_month) + 20, 440, { size: 28, tone: "claims" }));
  await ep16Late(ctx, sceneText(ctx, p, `about 1 month in ${ep16Nc.chance_one_in}; in a year, ${tbNum(ep16Nc.year_chance_pct, 0)}% chance`, 800, 630, { anchor: "middle", size: 28 }));
}

/** Page 5: prior-year release. */
async function ep16D2Prior(ctx) {
  const p = ep16D2Focus(3);
  const bars = tbBars(ctx, p, { x: 200, y: 370, w: 560, h: 200, max: 70, bars: [
    { label: "Accident year", value: ep16Y.this_ay_lr_pct, tone: "claims", text: tbPct(ep16Y.this_ay_lr_pct) },
    { label: "Calendar year", value: ep16Y.calendar_lr_pct, tone: "plan", text: tbPct(ep16Y.calendar_lr_pct) }] });
  await bars.grow(800);
  const a = ep16Eq(ctx, p, [tbMoney(ep16Y.this_ay_claims), "−", [tbMoney(ep16Y.release), "profit"], "=", tbMoney(ep16Y.calendar_claims)], { x: 1180, y: 440, size: 34, prefix: "p" });
  const b = ep16Eq(ctx, p, [tbMoney(ep16Y.calendar_claims), "÷", tbMoney(ep16Y.premium), "=", [tbPct(ep16Y.calendar_lr_pct), "plan"]], { x: 1180, y: 520, size: 34, prefix: "s" });
  await formulaBuild(ctx, a.drawing, a.ids, { each: 300 });
  await formulaBuild(ctx, b.drawing, b.ids, { each: 300 });
  await ep16Late(ctx, sceneText(ctx, p, `a release of ${tbNum(ep16Y.release_pts, 1)} points, not a better year`, 1180, 590, { anchor: "middle", size: 26, tone: "profit" }));
}

/** Episode 16, decision 2. */
export const ep16Decision2 = {
  id: "ep16-d2",
  title: "Tickets 2 to 5: re-diagnose the year",
  kind: "decision",
  setup: ep16D2Setup,
  beats: [
    {
      caption: "Four movements from the Tiny Book's year. Drag each one to its cause: rate behind claims inflation, mix drift, noise, or a prior-year release.",
      run: async (ctx) => {
        for (const c of ep16D2State.cards) await sceneFadeIn(ctx, c.g, 300);
        await ctx.ask({ type: "drag", root: ep16D2State.group, prompt: "Drag each movement to its cause", items: ep16D2Items, targets: ep16D2Targets,
          pairs: ep16D2Pairs, answer: ep16D2Pairs, hintFor: (id) => ep16D2Hints[id] });
        ep16D2State.group.replaceChildren();
      },
    },
    {
      caption: `Rate ${tbNum(bibleFigures.scenarios.price_walk.rate_pct, 0)}% against inflation ${tbNum(ep16Ra.inflation_pct, 0)}% leaves a gap of ${ep16RateGap}%: ${tbNum(ep16Sq.rows[1].inflation_factor, 2)} ÷ ${tbNum(bibleFigures.scenarios.price_walk.rate_factor, 2)} = ${tbNum(ep16Sq.gap_factor, 4)}. The loss ratio climbs ${tbNum(ep16Ra.lr0_pct, 1)}% → ${tbNum(ep16Ra.lr1_pct, 1)}% → ${tbPct(ep16Ra.lr2_pct)}.`,
      run: ep16D2Rate,
      more: `Earned rate lags written rate (episode 5): only ${tbNum(ep16Ra.earned_factor_y1 * 100 - 100, 0)}% of the ${tbNum(bibleFigures.scenarios.price_walk.rate_pct, 0)}% is earned in year 1, while claims rise ${tbNum(ep16Ra.inflation_pct, 0)}%. So the loss ratio goes ${tbNum(ep16Ra.lr0_pct, 1)}% × ${tbNum(ep16Ra.inflation_factor, 2)} ÷ ${tbNum(ep16Ra.earned_factor_y1, 2)} = ${tbPct(ep16Ra.lr1_pct)}, and ${tbPct(ep16Ra.lr2_pct)} in year 2. The cure is a rate change sized to the claims trend, not a better month.`,
    },
    {
      caption: `No rate change, yet the average premium rose ${tbNum(ep16Bl.avg_premium_change_pct, 2)}%: young drivers grew from ${tbPct(ep16Bl.rows[0].share_before_pct)} to ${tbPct(ep16Bl.rows[0].share_after_pct)} of premium. The loss ratio rose to ${tbPct(ep16Bl.weighted_after_pct)}.`,
      run: ep16D2Mix,
      more: `The book's average premium is a weighted average of the segments (episode 6). More young drivers, who pay ${tbMoney(bibleFigures.tiny_book.segments.young.premium)}, lift the average from ${tbNum(ep16Bl.before.avg_premium, 2)} to ${tbNum(ep16Bl.after.avg_premium, 2)}: a factor of ${tbNum(ep16Bl.avg_premium_factor, 5)}, or +${tbNum(ep16Bl.avg_premium_change_pct, 2)}%. That looks like price, but it is mix. The same mix lifts the loss ratio from ${tbPct(ep16Bl.weighted_before_pct)} to ${tbPct(ep16Bl.weighted_after_pct)}, ${tbNum(ep16Bl.rise_pts, 1)} points.`,
    },
    {
      caption: `${ep16N.high_month} claims against ${tbNum(ep16N.expected, 2)} expected is ${tbNum(ep16N.high_month_sds, 2)} sd. A month this high turns up about 1 in ${ep16Nc.chance_one_in} by chance, so across a year it is common: ${tbNum(ep16Nc.year_chance_pct, 0)}%.`,
      run: ep16D2Noise,
      more: `Young drivers have ${tbMoney(ep16N.policies_per_month)} policies a month at a frequency of 0.20: expected claims ${tbNum(ep16N.expected, 2)}, standard deviation √${tbNum(ep16N.expected, 2)} = ${tbNum(ep16N.sd, 2)}. ${ep16N.high_month} is (${ep16N.high_month} − ${tbNum(ep16N.expected, 2)}) ÷ ${tbNum(ep16N.sd, 2)} = ${tbNum(ep16N.high_month_sds, 2)} sd. One month outside the band is a prompt to look, not to reprice; act when it repeats.`,
    },
    {
      caption: `The calendar year shows ${tbPct(ep16Y.calendar_lr_pct)}, better than the accident year's ${tbPct(ep16Y.this_ay_lr_pct)}, only because ${tbMoney(ep16Y.release)} of earlier claims was released: ${tbNum(ep16Y.release_pts, 1)} points of premium.`,
      run: ep16D2Prior,
      more: `Calendar-year claims include the change in what earlier years are expected to cost (prior-year development, episode 2). This year's own claims are ${tbMoney(ep16Y.this_ay_claims)}; releasing ${tbMoney(ep16Y.release)} from last year's reserves brings the calendar figure to ${tbMoney(ep16Y.calendar_claims)}, ${tbPct(ep16Y.calendar_lr_pct)} of ${tbMoney(ep16Y.premium)} premium. The accident-year view, ${tbPct(ep16Y.this_ay_lr_pct)}, is the true picture of this year's business.`,
    },
  ],
};

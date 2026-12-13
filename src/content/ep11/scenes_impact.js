/**
 * scenes_impact.js — Episode 11, scenes 3-4: the impact assessment of +5% on young drivers,
 * built line by line (new sales, renewals, policies, premium, loss ratio, result) with
 * second-order effects; then the showpiece, a lever wired to four gauges that the learner moves.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { ep11Backdrop, ep11Gauge, ep11Sum, ep11Tag } from "./ep11_world.js";

const ep11I = bibleFigures.ep11.impact;
const ep11Base = ep11I.base;
const ep11Px = 0.45;
const ep11Fv = 1 + ep11I.rate_pct / 100;
const ep11F = tbNum(ep11Fv, 2);
const ep11En = tbNum(ep11I.nb_elasticity, 0);
const ep11Er = tbNum(ep11I.renewal_elasticity, 0);
const ep11ImpactState = { tag: null, asks: null, bars: {}, sums: [], pills: [] };

/** One horizontal bar of policies: a ghost of the starting count and a fill that can shrink. */
function ep11PolicyBar(ctx, y, label, count, tone) {
  const g = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, g, label, 80, y - 14, { size: 24 });
  ctx.el("rect", { x: 80, y, width: count * ep11Px, height: 46, rx: 8, style: "fill: none; stroke: rgba(251,241,220,0.4); stroke-width: 2; stroke-dasharray: 8 6" }, g);
  const fill = ctx.el("rect", { x: 80, y, width: count * ep11Px, height: 46, rx: 8, style: `fill: var(--tone-${tone})` }, g);
  const num = sceneText(ctx, g, tbMoney(count), 80 + count * ep11Px + 16, y + 33, { size: 28 });
  return { g, fill, num, count };
}

/** Shrink a policy bar to a new count, counting its number down. */
async function ep11Shrink(ctx, bar, to) {
  await Promise.all([
    ctx.animate(bar.fill, [{ width: `${bar.count * ep11Px}px` }, { width: `${to * ep11Px}px` }], { duration: 900, easing: "ease-in-out" }),
    ctx.countTo(bar.num, bar.count, to, 900, (v) => tbMoney(Math.round(v))),
  ]);
  bar.fill.setAttribute("width", to * ep11Px);
  bar.num.textContent = `${tbMoney(to)}  (was ${tbMoney(bar.count)})`;
}

/** Scene 3 picture: the proposal tag, two policy bars, six lines of arithmetic, three pills. */
function ep11ImpactSetup(ctx) {
  ep11Backdrop(ctx);
  ep11ImpactState.tag = ctx.el("g", { style: "opacity: 0" });
  ep11Tag(ctx, ep11ImpactState.tag, `Young drivers +${ep11I.rate_pct}%`, 260, 110, { size: 32, tone: "young" });
  ep11ImpactState.asks = ctx.el("g", { style: "opacity: 0" });
  ["Premium?", "Volume?", "Loss ratio?"].forEach((q, i) => ep11Tag(ctx, ep11ImpactState.asks, q, 1150, 220 + i * 110, { size: 34, tone: ["premium", "plan", "claims"][i] }));
  ep11ImpactState.bars = {
    ren: ep11PolicyBar(ctx, 230, `Renewals (${tbNum(ep11I.retention_pct, 0)}% retention)`, ep11Base.renewals_after, "mature"),
    nb: ep11PolicyBar(ctx, 340, "New sales", ep11Base.new_after, "young"),
  };
  const lines = [
    ["nb", [tbMoney(ep11I.new_before), "×", `${ep11F}⁻³`, "=", tbMoney(ep11I.new_before), "×", tbNum(ep11I.nb_factor, 3), "=", tbMoney(ep11I.new_after)]],
    ["ren", [tbMoney(ep11I.renewals_before), "×", `${ep11F}⁻¹`, "=", tbMoney(ep11I.renewals_before), "×", tbNum(ep11I.ren_factor, 3), "=", tbMoney(ep11I.renewals_after)]],
    ["pol", [tbMoney(ep11I.new_after), "+", tbMoney(ep11I.renewals_after), "=", `${tbMoney(ep11I.policies)} policies`]],
    ["gwp", [tbMoney(ep11I.policies), "×", tbMoney(ep11I.premium), "=", tbMoney(ep11I.gwp)]],
    ["lr", [tbMoney(ep11I.loss_cost), "÷", tbMoney(ep11I.premium), "=", tbPct(ep11I.loss_ratio_pct)]],
    ["res", [tbMoney(ep11I.gwp), "−", tbMoney(ep11I.costs), "−", tbMoney(ep11I.claims), "=", tbMoney(ep11I.result)]],
  ];
  const names = { nb: "New sales", ren: "Renewals", pol: "Policies", gwp: "Premium", lr: "Loss ratio", res: "Result" };
  ep11ImpactState.sums = lines.map(([key, pieces], i) => {
    const sum = ep11Sum(ctx, `ep11i${key}`, pieces, { x: 900, y: 130 + i * 78, size: 34, tone: key === "lr" ? "claims" : "profit" });
    const label = sceneText(ctx, sum.drawing.group, names[key], -24, -4, { anchor: "end", size: 22, cls: "scene-note" });
    label.style.opacity = "0";
    sum.label = label;
    const build = sum.build;
    sum.build = async (c) => { await sceneFadeIn(c, label, 200); await build(c); };
    return sum;
  });
  const pills = [["Leavers may be lower risks", 330, 480, "plan"], ["Rivals may follow, or not", 330, 560, "plan"],
    [`Book loss ratio ${tbPct(ep11I.book_lr_before_pct)} → ${tbPct(ep11I.book_lr_after_pct)}`, 1130, 610, "profit"]];
  ep11ImpactState.pills = pills.map(([text, x, y, tone]) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ep11Tag(ctx, g, text, x, y, { size: 26, tone });
    return g;
  });
}

/** Episode 11, scene 3. */
export const ep11Scene3 = {
  id: "ep11-s3",
  title: "Estimating the impact",
  kind: "film",
  setup: ep11ImpactSetup,
  beats: [
    {
      caption: `Pricing proposes +${ep11I.rate_pct}% on young drivers. An impact assessment estimates what a change will do to premium, volume and loss ratio before anyone pulls the lever.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep11ImpactState.tag, 500); await sceneFadeIn(ctx, ep11ImpactState.asks, 500); },
    },
    {
      caption: `Suppose that without the change young drivers stand still: ${tbMoney(ep11Base.renewals_after)} renew, at ${tbNum(ep11I.retention_pct, 0)}% retention, and ${tbMoney(ep11Base.new_after)} new sales replace those who leave.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep11ImpactState.bars.ren.g, 400); await sceneFadeIn(ctx, ep11ImpactState.bars.nb.g, 400); },
      more: `The Tiny Book keeps ${tbNum(ep11I.retention_pct, 0)}% of its customers at renewal (Episode 4). For young drivers' ${tbMoney(ep11Base.policies)} policies that is ${tbMoney(ep11Base.renewals_after)} renewals, leaving ${tbMoney(ep11Base.new_after)} to replace with new sales. Starting from "standing still" keeps the arithmetic clean: any change from here is the effect of the price.`,
    },
    {
      caption: `New customers react with elasticity ${ep11En}: ${ep11F} to the power ${ep11En} is ${tbNum(ep11I.nb_factor, 3)}, so ${tbMoney(ep11I.new_before)} new sales become ${tbMoney(ep11I.new_after)}.`,
      run: async (ctx) => { await sceneFadeOut(ctx, ep11ImpactState.asks, 300); await ep11ImpactState.sums[0].build(ctx); await ep11Shrink(ctx, ep11ImpactState.bars.nb, ep11I.new_after); },
      more: [
        `Elasticity ${ep11En} (Episode 4) says sales move by the price factor to the power ${ep11En}.`,
        `${ep11F} to the power ${ep11En} = 1 ÷ (${ep11F} × ${ep11F} × ${ep11F}) = 1 ÷ ${tbNum(ep11Fv ** 3, 3)} = ${tbNum(ep11I.nb_factor, 3)}.`,
        `New sales: ${tbMoney(ep11I.new_before)} × ${tbNum(ep11I.nb_factor, 3)} = ${tbNum(ep11I.new_before * ep11I.nb_factor, 1)}, about ${tbMoney(ep11I.new_after)}: ${tbNum(ep11I.nb_change_pct, 1)}%. It is the same fall as conversion ${tbPct(bibleFigures.scenarios.elasticity.base_conversion_pct, 2)} → ${tbPct(bibleFigures.ep11.predicted_conversion_pct, 2)}.`,
      ].join("\n\n"),
    },
    {
      caption: `Renewing customers react less; suppose elasticity ${ep11Er}. ${tbMoney(ep11I.renewals_before)} renewals become ${tbMoney(ep11I.renewals_after)}. Policies: ${tbMoney(ep11I.new_after)} + ${tbMoney(ep11I.renewals_after)} = ${tbMoney(ep11I.policies)}, down ${tbNum(-ep11I.policies_change_pct, 1)}%.`,
      run: async (ctx) => {
        await ep11ImpactState.sums[1].build(ctx);
        await ep11Shrink(ctx, ep11ImpactState.bars.ren, ep11I.renewals_after);
        await ep11ImpactState.sums[2].build(ctx);
      },
      more: `Customers who already hold a policy compare prices less often, so they react less. Here we suppose a third as strongly: elasticity ${ep11Er}. ${ep11F} to the power ${ep11Er} = 1 ÷ ${ep11F} = ${tbNum(ep11I.ren_factor, 3)}; ${tbMoney(ep11I.renewals_before)} × ${tbNum(ep11I.ren_factor, 3)} = ${tbNum(ep11I.renewals_before * ep11I.ren_factor, 1)}, about ${tbMoney(ep11I.renewals_after)}. Together ${tbMoney(ep11I.policies)} policies, ${tbMoney(-ep11I.policies_change)} fewer than ${tbMoney(ep11Base.policies)}: ${tbNum(ep11I.policies_change_pct, 1)}%. Both elasticities are estimates; the test later checks them.`,
    },
    {
      caption: `Premium: ${tbMoney(ep11I.policies)} × ${tbMoney(ep11I.premium)} = ${tbMoney(ep11I.gwp)}, down ${tbMoney(-ep11I.gwp_change)}. A ${ep11I.rate_pct}% rate rise, yet less premium: the customers lost outweigh the higher price.`,
      run: (ctx) => ep11ImpactState.sums[3].build(ctx),
      more: `The new average premium is ${tbMoney(ep11Base.premium)} × ${ep11F} = ${tbMoney(ep11I.premium)}. Premium: ${tbMoney(ep11I.policies)} × ${tbMoney(ep11I.premium)} = ${tbMoney(ep11I.gwp)}, against ${tbMoney(ep11Base.gwp)} before: ${tbMoney(ep11I.gwp_change)} (${tbNum(ep11I.gwp_change_pct, 1)}%). Rate is not premium: ${ep11I.rate_pct}% more per policy on ${tbNum(-ep11I.policies_change_pct, 1)}% fewer policies is less money in.`,
    },
    {
      caption: `Loss ratio: ${tbMoney(ep11I.loss_cost)} ÷ ${tbMoney(ep11I.premium)} = ${tbPct(ep11I.loss_ratio_pct)}, down ${tbNum(-ep11I.lr_change_pts, 1)} points. The result climbs from ${tbMoney(ep11Base.result)} to ${tbMoney(ep11I.result)}: fewer customers, more margin on each.`,
      run: async (ctx) => { await ep11ImpactState.sums[4].build(ctx); await ep11ImpactState.sums[5].build(ctx); },
      more: [
        `Each policy still costs ${tbMoney(ep11I.loss_cost)} in claims (we suppose those who leave are average risks), so the loss ratio is ${tbMoney(ep11I.loss_cost)} ÷ ${tbMoney(ep11I.premium)} = ${tbPct(ep11I.loss_ratio_pct)}, from ${tbPct(ep11Base.loss_ratio_pct)}.`,
        `Result = premium − running costs (30%) − claims. After: ${tbMoney(ep11I.gwp)} − ${tbMoney(ep11I.costs)} − ${tbMoney(ep11I.policies)} × ${tbMoney(ep11I.loss_cost)} = ${tbMoney(ep11I.result)}. Before: ${tbMoney(ep11Base.gwp)} − ${tbMoney(ep11Base.costs)} − ${tbMoney(ep11Base.claims)} = ${tbMoney(ep11Base.result)}. Gain: ${tbMoney(ep11I.result_change)}.`,
      ].join("\n\n"),
    },
    {
      caption: "Second-order effects are the knock-on ones: the leavers may be the lower risks, rivals may follow or not, and the whole book shifts.",
      run: async (ctx) => { for (const p of ep11ImpactState.pills) await sceneFadeIn(ctx, p, 350); },
      more: [
        "The first-order effect is the arithmetic above. Second-order effects come after: if the customers who leave are the careful ones who shop around, the loss cost of those who stay rises and the loss ratio improves less than the ${tbPct(ep11I.loss_ratio_pct)} worked out. A rival may copy the rise, so fewer leave, or hold, so more leave.",
        `The book moves too: premium ${tbMoney(bibleFigures.tiny_book.book.gwp)} − ${tbMoney(-ep11I.gwp_change)} = ${tbMoney(ep11I.book_gwp_after)}, claims ${tbMoney(bibleFigures.tiny_book.book.claims)} − ${tbMoney(-ep11I.claims_change)} = ${tbMoney(ep11I.book_claims_after)}, loss ratio ${tbMoney(ep11I.book_claims_after)} ÷ ${tbMoney(ep11I.book_gwp_after)} = ${tbPct(ep11I.book_lr_after_pct)}.`,
      ].join("\n\n"),
    },
  ],
};

const ep11Panel = bibleFigures.ep11.panel;
const ep11Row = (rate) => ep11Panel.find((r) => r.rate_pct === rate);
const ep11PanelState = { gauges: [], slider: null, still: null, knob: null };
const ep11TrackX = [380, 1480];
const ep11Signed = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}%`;

/** Set the four gauges to the row for a rate change. */
function ep11PanelShow(rate) {
  const row = ep11Row(rate);
  const [g, p, l, r] = ep11PanelState.gauges;
  g.set(row.gwp, tbMoney(row.gwp));
  p.set(row.policies, tbMoney(row.policies));
  l.set(row.loss_ratio_pct, tbPct(row.loss_ratio_pct));
  r.set(row.result, tbMoney(row.result));
}

/** Scene 4 picture: four gauges and the lever's track. */
function ep11PanelSetup(ctx) {
  ep11Backdrop(ctx);
  const specs = [["Premium", "premium", 1140000, 1240000, "gwp"], ["Policies", "plan", 850, 1100, "policies"], ["Loss ratio", "claims", 59, 72, "loss_ratio_pct"], ["Result", "profit", -20000, 120000, "result"]];
  ep11PanelState.gauges = specs.map(([label, tone, min, max, key], i) => ep11Gauge(ctx, ctx.root, { cx: 230 + i * 380, cy: 300, r: 115, label, tone, min, max, mark: ep11Row(0)[key] }));
  ep11PanelShow(0);
  sceneText(ctx, ctx.root, "pale tick on each gauge: today", 800, 420, { anchor: "middle", size: 22, cls: "scene-note" });
  sceneText(ctx, ctx.root, "Young-driver", 70, 520, { size: 28, tone: "young" });
  sceneText(ctx, ctx.root, "rate change", 70, 556, { size: 28, tone: "young" });
  ep11PanelState.slider = ctx.el("g", {});
  ep11PanelState.still = ctx.el("g", { style: "opacity: 0" });
  const x5 = ep11TrackX[0] + ((5 + 5) / 15) * (ep11TrackX[1] - ep11TrackX[0]);
  ctx.el("line", { x1: ep11TrackX[0], y1: 530, x2: ep11TrackX[1], y2: 530, style: "stroke: var(--colour-paper); stroke-width: 6; opacity: 0.55; stroke-linecap: round" }, ep11PanelState.still);
  for (const v of [-5, 0, 5, 10]) {
    const x = ep11TrackX[0] + ((v + 5) / 15) * (ep11TrackX[1] - ep11TrackX[0]);
    sceneText(ctx, ep11PanelState.still, ep11Signed(v), x, 578, { anchor: "middle", size: 24 });
  }
  ep11PanelState.knob = ctx.el("circle", { cx: x5, cy: 530, r: 22, style: "fill: var(--colour-amber)" }, ep11PanelState.still);
}

/** Episode 11, scene 4. */
export const ep11Scene4 = {
  id: "ep11-s4",
  title: "The lever panel",
  kind: "film",
  setup: ep11PanelSetup,
  beats: [
    {
      caption: "The lever panel: the young-driver rate, wired to four gauges. Drag the lever to both ends and watch premium, policies, loss ratio and result respond.",
      run: async (ctx) => {
        const stops = ep11Panel.map((r) => ({ value: r.rate_pct, label: r.rate_pct % 5 === 0 ? ep11Signed(r.rate_pct) : "" }));
        await ctx.ask({ type: "slider", root: ep11PanelState.slider, prompt: "Young-driver rate change",
          x1: ep11TrackX[0], x2: ep11TrackX[1], y: 530, min: -5, max: 10, step: 1, value: 0, stops,
          format: ep11Signed, onChange: (v) => ep11PanelShow(v), until: (v, seen) => seen.has(-5) && seen.has(10), answer: 5 });
      },
      more: `Each step of the lever repeats the impact assessment for that rate change: new sales move with elasticity ${ep11En}, renewals with ${ep11Er}, each policy still costs ${tbMoney(ep11I.loss_cost)} in claims, and running costs take 30% of premium. The pale tick on each gauge marks today. Down the lever, the book grows but the result falls; up the lever, the reverse.`,
    },
    {
      caption: `At +${ep11I.rate_pct}% the gauges read what the impact assessment found: premium ${tbMoney(ep11I.gwp)}, ${tbMoney(ep11I.policies)} policies, loss ratio ${tbPct(ep11I.loss_ratio_pct)}, result ${tbMoney(ep11I.result)}.`,
      run: async (ctx) => {
        ep11PanelState.slider.replaceChildren();
        ep11PanelState.knob.setAttribute("cx", ep11TrackX[0] + ((ep11I.rate_pct + 5) / 15) * (ep11TrackX[1] - ep11TrackX[0]));
        ep11PanelState.still.style.opacity = "1";
        ep11PanelShow(ep11I.rate_pct);
        await ctx.wait(300);
      },
    },
    {
      caption: `Further up, the result climbs while the book shrinks: at +10% only ${tbMoney(ep11Row(10).policies)} policies remain. Elasticity was measured near today's price, so big moves are guesses.`,
      run: async (ctx) => {
        const row = ep11Row(10);
        const [g, p, l, r] = ep11PanelState.gauges;
        await Promise.all([ctx.animate(ep11PanelState.knob, [{ transform: "translateX(0px)" }, { transform: `translateX(${(5 / 15) * (ep11TrackX[1] - ep11TrackX[0])}px)` }], { duration: 900 }),
          g.move(ctx, row.gwp, tbMoney(row.gwp)), p.move(ctx, row.policies, tbMoney(row.policies)),
          l.move(ctx, row.loss_ratio_pct, tbPct(row.loss_ratio_pct)), r.move(ctx, row.result, tbMoney(row.result))]);
        ep11PanelState.knob.style.transform = `translateX(${(5 / 15) * (ep11TrackX[1] - ep11TrackX[0])}px)`;
      },
      more: `At +10%: ${tbMoney(ep11Row(10).policies)} policies at ${tbMoney(ep11Row(10).premium)}, premium ${tbMoney(ep11Row(10).gwp)}, loss ratio ${tbPct(ep11Row(10).loss_ratio_pct)}, result ${tbMoney(ep11Row(10).result)}. On paper the result keeps rising, but the elasticities were estimated from small price moves. A 10% rise may lose far more customers than ${ep11En} says, and a smaller book still has to cover its fixed costs and its place on comparison sites. Big moves are tested in small steps.`,
    },
  ],
};

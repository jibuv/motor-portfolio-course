/**
 * scenes_drivers.js — Episode 13, scene 5 and decision 1. What drives retention (renewal price
 * change, claims service, tenure, channel), the two channels turned into expected years and
 * customer values, and the choice between a claims-service fix and cheaper acquisition.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { ep13Backdrop, ep13Plum, ep13Sum, ep13Tag } from "./ep13_world.js";

const ep13Ch = bibleFigures.ep13.channels;
const ep13Direct = ep13Ch.rows[0];
const ep13Pcw = ep13Ch.rows[1];
const ep13RCv = bibleFigures.ep13.customer_value;
const ep13Mg = ep13RCv.margin;
const ep13Drivers = [
  ["Renewal price change", "↓", "A big rise at renewal", "sends more customers", "shopping around."],
  ["Claims service", "↑", "A claim handled well", "keeps the customer;", "handled badly, loses them."],
  ["Tenure", "↑", "Customers who have", "stayed a while are often", "likelier to stay again."],
  ["Channel", "↓", "Customers who arrive", "by price comparison", "often shop again."],
];
const ep13S5 = { cards: [], years: null, yearSums: [], vals: null, valSums: [], tiles: [] };
const ep13RRow = (ch) => (ch === ep13Direct ? 190 : 330);

/** One channel row: a bar from x = 480, label to its left. */
function ep13ChRow(ctx, parent, ch, parts, text) {
  sceneText(ctx, parent, `${ch.key === "direct" ? "Direct" : "Comparison sites"}, ${tbNum(ch.retention_pct, 0)}%`, 440, ep13RRow(ch) + 44, { anchor: "end", size: 28 });
  let x = 480;
  for (const [v, tone, plum] of parts) {
    ctx.el("rect", { x, y: ep13RRow(ch), width: v, height: 66, rx: 8, style: plum ? ep13Plum : `fill: var(--tone-${tone})` }, parent);
    x += v;
  }
  sceneText(ctx, parent, text, x + 20, ep13RRow(ch) + 46, { size: 32 });
}

/** Scene 5 picture: four hidden driver cards, then channel rows built in hidden groups. */
function ep13S5Setup(ctx) {
  ep13Backdrop(ctx);
  ep13S5.cards = ep13Drivers.map(([title, arrow, ...lines], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 100 + i * 370;
    ctx.el("rect", { x, y: 160, width: 340, height: 330, rx: 20, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-amber); stroke-width: 3" }, g);
    sceneText(ctx, g, title, x + 170, 215, { anchor: "middle", size: 27, tone: "plan" });
    sceneText(ctx, g, arrow, x + 170, 330, { anchor: "middle", size: 100, tone: arrow === "↑" ? "profit" : "claims" });
    lines.forEach((l, k) => sceneText(ctx, g, l, x + 170, 385 + k * 34, { anchor: "middle", size: 23 }));
    return g;
  });
  ep13S5.years = ctx.el("g", { style: "opacity: 0" });
  const unit = 90;
  for (const ch of [ep13Direct, ep13Pcw]) ep13ChRow(ctx, ep13S5.years, ch, [[ch.expected_years * unit, "premium"]], `${tbNum(ch.expected_years, 2)} years`);
  ep13S5.yearSums = [ep13Direct, ep13Pcw].map((ch, i) => ep13Sum(ctx, `s5y${i}`, ["1", "÷", tbNum(1 - ch.retention_pct / 100, 2), "=", tbNum(ch.expected_years, 2)], { x: 480, y: 475 + i * 80, size: 42, tone: "premium" }));
  ep13S5.vals = ctx.el("g", { style: "opacity: 0" });
  for (const ch of [ep13Direct, ep13Pcw]) ep13ChRow(ctx, ep13S5.vals, ch, [[ch.cost_per_sale, "", true], [ch.stream - ch.cost_per_sale, "profit"]], `value ${tbMoney(ch.value)}`);
  ep13S5.valSums = [ep13Direct, ep13Pcw].map((ch, i) => ep13Sum(ctx, `s5v${i}`, [String(ep13Mg), "÷", tbNum(1 - ch.retention_pct / 100, 2), "−", String(ch.cost_per_sale), "=", tbMoney(ch.value)], { x: 480, y: 475 + i * 80, size: 42 }));
  ep13S5.tiles = [["Saved on winning each one", tbMoney(ep13Direct.cost_per_sale - ep13Pcw.cost_per_sale), "plan"], ["Lost in value each", tbMoney(ep13Ch.value_gap), "claims"]].map(([label, value, tone], i) => {
    const t = tbTile(ctx, ctx.root, { x: 380 + i * 460, y: 470, w: 420, h: 170, size: 64, label, value, tone });
    t.group.style.opacity = "0";
    return t.group;
  });
}

/** Episode 13, scene 5. */
export const ep13Scene5 = {
  id: "ep13-s5",
  title: "What keeps customers",
  kind: "film",
  setup: ep13S5Setup,
  beats: [
    {
      caption: "Four things move retention: how much the renewal price changes, how claims are handled, how long the customer has stayed (tenure), and the channel they came through.",
      run: async (ctx) => { for (const c of ep13S5.cards) await sceneFadeIn(ctx, c, 420); },
      more: "Retention is not a dial you turn directly. Price at renewal matters because customers compare. A claim is the moment of truth: the customer sees what they bought. Tenure often helps, because long-standing customers tend to stay. And the channel counts, because customers who found you on a comparison site are used to shopping around. Each driver has an owner in the team, so a change in retention points to who to ask.",
    },
    {
      caption: `Channels differ. Direct customers keep ${tbNum(ep13Direct.retention_pct, 0)}%, comparison-site customers ${tbNum(ep13Pcw.retention_pct, 0)}%. That is ${tbNum(ep13Direct.expected_years, 2)} expected years against ${tbNum(ep13Pcw.expected_years, 2)}.`,
      run: async (ctx) => {
        await Promise.all(ep13S5.cards.map((c) => sceneFadeOut(ctx, c, 300)));
        await sceneFadeIn(ctx, ep13S5.years, 500);
        for (const s of ep13S5.yearSums) await s.build(ctx);
      },
      more: `Expected years = 1 ÷ (1 − retention). Direct: 1 ÷ (1 − ${tbNum(ep13Direct.retention_pct / 100, 2)}) = 1 ÷ ${tbNum(1 - ep13Direct.retention_pct / 100, 2)} = ${tbNum(ep13Direct.expected_years, 2)}. Comparison sites: 1 ÷ (1 − ${tbNum(ep13Pcw.retention_pct / 100, 2)}) = 1 ÷ ${tbNum(1 - ep13Pcw.retention_pct / 100, 2)} = ${tbNum(ep13Pcw.expected_years, 2)}. The two retention rates average ${tbNum((ep13Direct.retention_pct + ep13Pcw.retention_pct) / 2, 0)}%, the book's rate, but the customers behind them are very different.`,
    },
    {
      caption: `Same margin of ${ep13Mg} a year, but each channel pays its own cost to win a customer: ${tbMoney(ep13Direct.cost_per_sale)} direct, ${tbMoney(ep13Pcw.cost_per_sale)} on comparison sites. Value: ${tbMoney(ep13Direct.value)} against ${tbMoney(ep13Pcw.value)}.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep13S5.years, 300), ...ep13S5.yearSums.map((s) => sceneFadeOut(ctx, s.drawing.group, 300))]);
        await sceneFadeIn(ctx, ep13S5.vals, 500);
        for (const s of ep13S5.valSums) await s.build(ctx);
      },
      more: `Direct: ${ep13Mg} ÷ ${tbNum(1 - ep13Direct.retention_pct / 100, 2)} = ${tbMoney(ep13Direct.stream)} (rounded), less ${tbMoney(ep13Direct.cost_per_sale)} = ${tbMoney(ep13Direct.value)}. Comparison sites: ${ep13Mg} ÷ ${tbNum(1 - ep13Pcw.retention_pct / 100, 2)} = ${tbMoney(ep13Pcw.stream)}, less ${tbMoney(ep13Pcw.cost_per_sale)} = ${tbMoney(ep13Pcw.value)}. We assume both channels earn the same margin; in practice the margin can differ too. Multiplied by each channel's sales: ${tbMoney(ep13Direct.sales)} × ${tbMoney(ep13Direct.value)} = ${tbMoney(ep13Direct.cohort_value)} and ${tbMoney(ep13Pcw.sales)} × ${tbMoney(ep13Pcw.value)} = ${tbMoney(ep13Pcw.cohort_value)}.`,
    },
    {
      caption: `Comparison-site customers cost ${tbMoney(ep13Direct.cost_per_sale - ep13Pcw.cost_per_sale)} less to win but are worth ${tbMoney(ep13Ch.value_gap)} less. A cheap sale is not a cheap customer.`,
      run: async (ctx) => {
        await Promise.all(ep13S5.valSums.map((s) => sceneFadeOut(ctx, s.drawing.group, 300)));
        for (const t of ep13S5.tiles) await sceneFadeIn(ctx, t, 500);
      },
      more: `Winning on a comparison site costs ${tbMoney(ep13Direct.cost_per_sale)} − ${tbMoney(ep13Pcw.cost_per_sale)} = ${tbMoney(ep13Direct.cost_per_sale - ep13Pcw.cost_per_sale)} less per sale. But the customer is worth ${tbMoney(ep13Direct.value)} − ${tbMoney(ep13Pcw.value)} = ${tbMoney(ep13Ch.value_gap)} less, about ${ep13Ch.value_gap_pct}% more value direct. Compare channels on value, not only on the cost of the sale.`,
    },
  ],
};

const ep13Sv = bibleFigures.ep13.service;
const ep13RB = ep13RCv.cases[1];
const ep13RA = ep13RCv.cases[0];
const ep13D1Options = [
  { id: "cheaper", label: `Cut the cost of winning a customer to ${tbMoney(ep13Sv.cac_after)}`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "service", label: `Fix claims service to lift retention to ${ep13RB.retention_pct}%`, x: 200, y: 490, width: 1200, height: 76 },
  { id: "same", label: "They add the same value per customer", x: 200, y: 580, width: 1200, height: 76 },
];
const ep13D1Hints = {
  cheaper: `Cutting the cost saves ${tbMoney(ep13Sv.cac_cut)} once per customer. Work out the value with retention at ${ep13RB.retention_pct}% and compare the two gains.`,
  same: `Compare ${tbMoney(ep13RA.margin_stream)} − ${tbMoney(ep13Sv.cac_after)} with ${tbMoney(ep13RB.margin_stream)} − ${tbMoney(ep13RCv.acquisition_cost)}. They are not close.`,
};
const ep13D1State = { group: null, result: null };

/** Ask until the learner picks the retention fix. */
async function ep13D1Ask(ctx) {
  for (;;) {
    ep13D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep13D1State.group, prompt: "Which is worth more per customer?", options: ep13D1Options, answer: "service" });
    if (chosen === "service") return;
    ctx.hint(ep13D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 13, decision 1. */
export const ep13Decision1 = {
  id: "ep13-d1",
  title: "Service or cheaper winning?",
  kind: "decision",
  setup: (ctx) => {
    ep13Backdrop(ctx);
    sceneText(ctx, ctx.root, "Two projects cost the same to deliver.", 800, 110, { anchor: "middle", size: 34 });
    ep13Tag(ctx, ctx.root, `Claims service: retention ${ep13RA.retention_pct}% to ${ep13RB.retention_pct}%`, 460, 220, { size: 28, tone: "premium" });
    ep13Tag(ctx, ctx.root, `Marketing: cost to win ${tbMoney(ep13RCv.acquisition_cost)} to ${tbMoney(ep13Sv.cac_after)}`, 1140, 220, { size: 28, tone: "plan" });
    ep13Tag(ctx, ctx.root, `Today: ${tbMoney(ep13RCv.margin)} a year margin, value ${tbMoney(ep13RA.value)}`, 800, 320, { size: 28, tone: "profit" });
    ep13D1State.group = ctx.el("g", {});
    ep13D1State.result = ctx.el("g", { style: "opacity: 0" });
    [["Service fix", ep13Sv.value_service, ep13Sv.gain_service, "profit"], ["Cheaper winning", ep13Sv.value_cut, ep13Sv.gain_cut, "plan"]].forEach(([label, value, gain, tone], i) => {
      tbTile(ctx, ep13D1State.result, { x: 360 + i * 480, y: 410, w: 420, h: 190, size: 60, label: `${label} (+${tbMoney(gain)})`, value: tbMoney(value), tone });
    });
  },
  beats: [
    {
      caption: `Better claims service could lift retention from ${ep13RA.retention_pct}% to ${ep13RB.retention_pct}%. Marketing could cut the cost of winning a customer from ${tbMoney(ep13RCv.acquisition_cost)} to ${tbMoney(ep13Sv.cac_after)}. Which is worth more per customer?`,
      run: (ctx) => ep13D1Ask(ctx),
    },
    {
      caption: `Retention: ${tbMoney(ep13RA.value)} to ${tbMoney(ep13RB.value)}, up ${tbMoney(ep13Sv.gain_service)}. Cheaper winning: ${tbMoney(ep13RA.margin_stream)} − ${tbMoney(ep13Sv.cac_after)} = ${tbMoney(ep13Sv.value_cut)}, up ${tbMoney(ep13Sv.gain_cut)}. Claims service is a retention driver.`,
      run: async (ctx) => { ep13D1State.group.replaceChildren(); await sceneFadeIn(ctx, ep13D1State.result, 600); },
      more: `Better retention acts on every year of the stream: ${tbMoney(ep13RCv.margin)} ÷ (1 − ${tbNum(ep13RB.retention_pct / 100, 2)}) = ${tbMoney(ep13RB.margin_stream)}, less ${tbMoney(ep13RCv.acquisition_cost)} = ${tbMoney(ep13RB.value)}. A cheaper sale acts once: ${tbMoney(ep13RA.margin_stream)} − ${tbMoney(ep13Sv.cac_after)} = ${tbMoney(ep13Sv.value_cut)}. Claims handling is easy to forget as a growth lever, but it decides who renews.`,
    },
  ],
};

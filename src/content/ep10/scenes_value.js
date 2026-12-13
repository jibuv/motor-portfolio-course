/**
 * scenes_value.js — Episode 10, scenes 3-4: what a customer is worth over the years they stay
 * (retention, lifetime margin, payback, marketing return), then the kinds of partner that feed
 * the book and one affinity scheme's own stated figures.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { ep10Backdrop, ep10Sum, ep10FadeAll } from "./ep10_world.js";

const ep10Vc = bibleFigures.ep10.channels;
const ep10D = ep10Vc.rows.direct;
const ep10P = ep10Vc.rows.pcw;
const ep10Vs = bibleFigures.ep10.scheme;
const ep10ValState = { sums: [], years: [], life: [], tiles: [], payback: [] };
const ep10Neg = (v) => tbNum(v, 0);

/** A labelled bar row; returns its group (hidden). */
function ep10VRow(ctx, label, y, parts, endText) {
  const g = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, g, label, 60, y + 40, { size: 28 });
  let left = 340;
  for (const p of parts) {
    ctx.el("rect", { x: left, y, width: Math.max(4, p.w - 3), height: 56, rx: 8, style: p.tone === "amber" ? "fill: var(--colour-amber)" : `fill: var(--tone-${p.tone})` }, g);
    const t = sceneText(ctx, g, p.text, left + p.w / 2, y + 38, { anchor: "middle", size: 26 });
    t.style.fill = "#14232B";
    left += p.w;
  }
  sceneText(ctx, g, endText, left + 18, y + 40, { size: 28 });
  return g;
}

/** Scene 3: margin sums, expected years, lifetime margin, marketing tiles. */
function ep10ValueSetup(ctx) {
  ep10Backdrop(ctx);
  const sums = [
    ep10Sum(ctx, "ep10va", [tbNum(ep10Vc.avg_premium, 2), "×", tbPct(ep10Vc.margin_pct), "=", tbNum(ep10Vc.margin, 0)], { x: 560, y: 190, size: 44, tone: "profit", label: "margin a policy a year" }),
    ep10Sum(ctx, "ep10vb", [tbNum(ep10Vc.margin, 0), "−", tbNum(ep10D.cost_per_sale, 0), "=", ep10Neg(ep10D.first_year_left)], { x: 560, y: 290, size: 40, tone: "claims", label: "direct, year one" }),
    ep10Sum(ctx, "ep10vc", [tbNum(ep10Vc.margin, 0), "−", tbNum(ep10P.cost_per_sale, 0), "=", ep10Neg(ep10P.first_year_left)], { x: 560, y: 370, size: 40, tone: "profit", label: "sites, year one" }),
  ];
  ep10ValState.sums = sums;
  const head1 = sceneText(ctx, ctx.root, "years a customer stays", 340, 215, { size: 24, cls: "scene-note" });
  const head2 = sceneText(ctx, ctx.root, "margin over those years: acquisition cost, then what is left", 340, 440, { size: 24, cls: "scene-note" });
  head1.style.opacity = "0";
  head2.style.opacity = "0";
  const years = [["Direct", ep10D], ["Comparison sites", ep10P]].map(([name, r], i) =>
    ep10VRow(ctx, name, 240 + i * 80, [{ w: r.years * 90, tone: "premium", text: `${tbNum(r.years, 1)} years` }], `${tbPct(r.retention_pct, 0)} stay each year`));
  const life = [["Direct", ep10D], ["Comparison sites", ep10P]].map(([name, r], i) =>
    ep10VRow(ctx, name, 470 + i * 80, [{ w: r.cost_per_sale * 1.9, tone: "amber", text: tbNum(r.cost_per_sale, 0) }, { w: r.lifetime_net * 1.9, tone: "profit", text: tbNum(r.lifetime_net, 0) }], `= ${tbNum(r.lifetime_margin, 0)}`));
  ep10ValState.years = [head1, ...years];
  ep10ValState.life = [head2, ...life];
  const tiles = [["Marketing spend", tbMoney(ep10Vc.spend), "sun"], ["Margin over customers' lives", tbMoney(ep10Vc.lifetime_margin_total), "profit"], ["Margin per 1 spent", tbNum(ep10Vc.return_per_unit, 1), "plan"]]
    .map(([label, value, tone], i) => tbTile(ctx, ctx.root, { x: 100 + i * 490, y: 190, w: 420, h: 170, label, value, tone, size: 54 }).group);
  const pay = [sceneText(ctx, ctx.root, `Payback: direct ${tbNum(ep10D.payback_years, 1)} years, sites ${tbNum(ep10P.payback_years, 1)} years`, 800, 460, { anchor: "middle", size: 34 }),
    sceneText(ctx, ctx.root, "payback = acquisition cost ÷ margin a year", 800, 510, { anchor: "middle", size: 24, cls: "scene-note" })];
  ep10ValState.tiles = tiles;
  ep10ValState.payback = pay;
  for (const n of [...tiles, ...pay]) n.style.opacity = "0";
}

/** Episode 10, scene 3. */
export const ep10Scene3 = {
  id: "ep10-s3",
  title: "What a customer is worth",
  kind: "film",
  setup: ep10ValueSetup,
  beats: [
    {
      caption: `A policy leaves ${tbPct(ep10Vc.margin_pct)} of ${tbNum(ep10Vc.avg_premium, 2)} a year after claims and running costs: ${tbNum(ep10Vc.margin, 0)}. Less acquisition cost, year one leaves ${ep10Neg(ep10D.first_year_left)} direct and ${ep10P.first_year_left} on the sites.`,
      run: async (ctx) => { for (const s of ep10ValState.sums) await s.build(ctx); },
      more: `The margin is what is left of 100 after claims ${tbNum(ep10Vc.loss_ratio_pct, 1)} and running costs ${ep10Vc.running_costs_pct}: 100 − ${tbNum(ep10Vc.loss_ratio_pct, 1)} − ${ep10Vc.running_costs_pct} = ${tbNum(ep10Vc.margin_pct, 1)}. On an average premium of ${tbNum(ep10Vc.avg_premium, 2)} that is ${tbNum(ep10Vc.margin, 0)} a year. Take off the acquisition cost: direct ${tbNum(ep10Vc.margin, 0)} − ${ep10D.cost_per_sale} = ${ep10Neg(ep10D.first_year_left)}; sites ${tbNum(ep10Vc.margin, 0)} − ${ep10P.cost_per_sale} = ${ep10P.first_year_left}. This matches the combined ratios over and under 100.`,
    },
    {
      caption: `Retention decides how long a customer stays. At ${tbPct(ep10D.retention_pct, 0)} a year a direct customer stays about 100 ÷ ${100 - ep10D.retention_pct} = ${tbNum(ep10D.years, 1)} years; at ${tbPct(ep10P.retention_pct, 0)}, ${tbNum(ep10P.years, 1)} years.`,
      run: async (ctx) => {
        for (const s of ep10ValState.sums) await sceneFadeOut(ctx, s.drawing.group, 300);
        await ep10FadeAll(ctx, ep10ValState.years, 450);
      },
      more: `If ${tbNum(ep10D.retention_pct, 0)} of every 100 customers renew, ${100 - ep10D.retention_pct} leave each year, so on average a customer lasts 100 ÷ ${100 - ep10D.retention_pct} = ${tbNum(100 / (100 - ep10D.retention_pct), 2)} years, shown as ${tbNum(ep10D.years, 1)}. For the sites: 100 ÷ ${100 - ep10P.retention_pct} = ${tbNum(ep10P.years, 1)}. This is a simple average that ignores later price changes; it is enough to compare channels.`,
    },
    {
      caption: `Over ${tbNum(ep10D.years, 1)} years a direct customer leaves ${ep10Vc.margin} × ${tbNum(ep10D.years, 1)} = ${ep10D.lifetime_margin}; after acquisition cost, ${ep10D.lifetime_net}. A site customer: ${ep10Vc.margin} × ${tbNum(ep10P.years, 1)} = ${ep10P.lifetime_margin}, less ${ep10P.cost_per_sale}, ${ep10P.lifetime_net}.`,
      run: (ctx) => ep10FadeAll(ctx, ep10ValState.life, 450),
    },
    {
      caption: `Marketing spend of ${tbMoney(ep10Vc.spend)} won ${tbMoney(ep10Vc.sales)} customers worth ${tbMoney(ep10Vc.lifetime_margin_total)} of margin: ${tbNum(ep10Vc.return_per_unit, 1)} for each 1 spent. Direct pays back in ${tbNum(ep10D.payback_years, 1)} years, the sites in ${tbNum(ep10P.payback_years, 1)}.`,
      run: async (ctx) => {
        for (const g of [...ep10ValState.years, ...ep10ValState.life]) await sceneFadeOut(ctx, g, 200);
        await ep10FadeAll(ctx, [...ep10ValState.tiles, ...ep10ValState.payback], 400);
      },
      more: `Spend: ${ep10D.sales} × ${ep10D.cost_per_sale} + ${tbMoney(ep10P.sales)} × ${ep10P.cost_per_sale} = ${tbMoney(ep10D.acquisition_total)} + ${tbMoney(ep10P.acquisition_total)} = ${tbMoney(ep10Vc.spend)}. Margin over the customers' lives: ${ep10D.sales} × ${ep10D.lifetime_margin} + ${tbMoney(ep10P.sales)} × ${ep10P.lifetime_margin} = ${tbMoney(ep10Vc.lifetime_margin_total)}. Return: ${tbMoney(ep10Vc.lifetime_margin_total)} ÷ ${tbMoney(ep10Vc.spend)} = ${tbNum(ep10Vc.return_per_unit, 1)}. Payback: ${ep10D.cost_per_sale} ÷ ${ep10Vc.margin} = ${tbNum(ep10D.payback_years, 1)} years direct; ${ep10P.cost_per_sale} ÷ ${ep10Vc.margin} = ${tbNum(ep10P.payback_years, 1)} years on the sites.`,
    },
  ],
};

const ep10Cards = [
  { title: "Broker", lines: ["Sells for the customer,", "shopping among insurers.", "Paid commission."] },
  { title: "Affinity scheme", lines: ["Sells to a group's", "members, such as a club", "or an employer."] },
  { title: "Partnership", lines: ["A standing deal with a", "firm that sells your", "cover beside its own."] },
  { title: "Embedded insurance", lines: ["Cover sold as a step", "inside another purchase,", "such as buying a car."] },
];
const ep10CardState = { cards: [], stubs: [], book: null, tiles: [], sum: null };

/** Scene 4: four partner cards feeding the book, then the scheme's figures. */
function ep10CardsSetup(ctx) {
  ep10Backdrop(ctx);
  ep10CardState.book = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 70, y: 580, width: 1460, height: 60, rx: 14, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-teal); stroke-width: 4" }, ep10CardState.book);
  sceneText(ctx, ep10CardState.book, "The Tiny Book", 800, 622, { anchor: "middle", size: 32 });
  ep10CardState.cards = ep10Cards.map((c, i) => {
    const x = 70 + i * 375;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y: 150, width: 350, height: 340, rx: 20, style: "fill: rgba(255,255,255,0.05); stroke: var(--colour-amber); stroke-width: 3" }, g);
    sceneText(ctx, g, c.title, x + 175, 210, { anchor: "middle", size: 30, tone: "sun" });
    c.lines.forEach((line, k) => sceneText(ctx, g, line, x + 175, 290 + k * 44, { anchor: "middle", size: 25 }));
    ctx.el("rect", { x: x + 163, y: 490, width: 24, height: 90, style: "fill: var(--colour-teal); opacity: 0.6" }, g);
    return g;
  });
  const s = ep10Vs;
  ep10CardState.tiles = [["Policies", tbMoney(s.policies), "teal"], ["Average premium", tbNum(s.avg_premium, 0), "premium"], ["Loss ratio", tbPct(s.loss_ratio_pct, 0), "claims"], ["Commission", tbPct(s.commission_pct, 0), "sun"]]
    .map(([label, value, tone], i) => tbTile(ctx, ctx.root, { x: 60 + i * 385, y: 190, w: 350, h: 170, label, value, tone: tone === "teal" ? undefined : tone, size: 56 }).group);
  ep10CardState.sum = ep10Sum(ctx, "ep10ca", [tbMoney(s.policies), "×", tbNum(s.avg_premium, 0), "=", tbMoney(s.now.premium)], { x: 660, y: 480, size: 44, tone: "premium", label: "premium" });
  for (const t of ep10CardState.tiles) t.style.opacity = "0";
}

/** Episode 10, scene 4. */
export const ep10Scene4 = {
  id: "ep10-s4",
  title: "Who sells for you",
  kind: "film",
  setup: ep10CardsSetup,
  beats: [
    {
      caption: "A broker is an intermediary that sells for the customer, shopping across several insurers. It is paid commission, and keeps your business only while your price and service compete.",
      run: async (ctx) => { await sceneFadeIn(ctx, ep10CardState.book, 300); await sceneFadeIn(ctx, ep10CardState.cards[0], 500); },
      more: "A broker acts for the customer, not for you. It compares your offer with others' and passes the customer to the one that suits. You pay it commission on each policy, the share of premium Episode 2 introduced. Because it can move customers away, a broker's loyalty is only as good as your price and service.",
    },
    {
      caption: "An affinity scheme sells to the members of a group, such as a club or an employer, under the group's name, with terms agreed for the whole group.",
      run: (ctx) => sceneFadeIn(ctx, ep10CardState.cards[1], 500),
    },
    {
      caption: "A partnership is a standing deal with a firm that sells your cover beside its own products. Embedded insurance is a step inside another purchase, such as buying a car.",
      run: async (ctx) => { await sceneFadeIn(ctx, ep10CardState.cards[2], 450); await sceneFadeIn(ctx, ep10CardState.cards[3], 450); },
      more: "In a partnership the other firm shows your cover to its customers, often under both names. Embedded insurance is the tightest version: the cover is offered inside the buying journey, for example as a line in the paperwork when a car is sold, so the customer never goes looking for it. Each of these is another pipe into the book, with its own terms and its own cost.",
    },
    {
      caption: `One partner, an affinity scheme, states its own figures: ${tbMoney(ep10Vs.policies)} policies at an average premium of ${ep10Vs.avg_premium}, a loss ratio of ${ep10Vs.loss_ratio_pct}%, and commission of ${ep10Vs.commission_pct}% of premium.`,
      run: async (ctx) => {
        for (const g of [...ep10CardState.cards, ep10CardState.book]) await sceneFadeOut(ctx, g, 250);
        await ep10FadeAll(ctx, ep10CardState.tiles, 300);
        await ep10CardState.sum.build(ctx);
      },
      more: `These are the scheme's own stated figures, so a portfolio manager checks them against the policy and claims records. Premium: ${tbMoney(ep10Vs.policies)} policies × ${ep10Vs.avg_premium} = ${tbMoney(ep10Vs.now.premium)}. The running costs other than commission are taken as ${ep10Vs.other_pct}% of premium, as in the Tiny Book. The next pages ask what this partner earns for the book, and how much commission it can bear.`,
    },
  ],
};

/**
 * scenes_slide.js — Episode 4, scene 6 and decision 3: the price slider and the thinnest
 * segment. The learner moves the price change from -5% to +5% and watches conversion, sales
 * and margin on new business; then a decision on cutting young drivers' prices to chase volume.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { ep04Say, ep04Bar, ep04Sum } from "./ep04_world.js";

const ep04SdSl = bibleFigures.ep04.slider;
const ep04Y = bibleFigures.ep04.young_cut;
const ep04YoungPrice = bibleFigures.ep04.site.our_price;
const ep04SdStop = (c) => ep04SdSl.stops.find((s) => s.change_pct === c);
const ep04SdState = { group: null, conv: null, sales: null, margin: null, price: null, bars: {}, sums: [] };
const ep04SdSign = (v) => (v > 0 ? `+${v}%` : v < 0 ? `−${-v}%` : "0%");

/** Draw the readouts and bars for a price change. */
function ep04SdShow(change) {
  const s = ep04SdStop(change);
  ep04SdState.price.textContent = change === 0 ? `today's price ${tbNum(s.price, 2)} per policy` : `price ${tbNum(s.price, 2)} per policy; today ${tbNum(ep04SdSl.avg_premium, 2)}`;
  ep04SdState.conv.textContent = tbPct(s.conversion_pct, 2);
  ep04SdState.conv.style.fill = change < 0 ? "var(--colour-amber)" : change > 0 ? "var(--colour-ember)" : "var(--colour-paper)";
  ep04SdState.sales.textContent = `sales ${tbMoney(s.sales)}`;
  ep04SdState.margin.textContent = `margin ${tbMoney(s.margin)}`;
  ep04SdState.bars.sales.set(s.sales * 0.1, tbMoney(s.sales));
  ep04SdState.bars.margin.set(s.margin / 600, tbMoney(s.margin));
}

/** Scene 6 picture: readouts on the left, sales and margin bars on the right, at today's price. */
function ep04SdSetup(ctx) {
  ep04Say(ctx, ctx.root, "conversion", 110, 120, { size: 30 });
  ep04SdState.conv = ep04Say(ctx, ctx.root, "", 110, 220, { size: 100 });
  ep04SdState.sales = ep04Say(ctx, ctx.root, "", 110, 300, { size: 44 });
  ep04SdState.margin = ep04Say(ctx, ctx.root, "", 110, 370, { size: 44, colour: "lime-gold" });
  ep04SdState.price = ep04Say(ctx, ctx.root, "", 110, 430, { size: 26, cls: "scene-note" });
  ep04Say(ctx, ctx.root, "margin on new business: sales × (price × 70% − claims per policy)", 110, 470, { size: 22, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 960, y1: 440, x2: 1500, y2: 440 });
  ep04SdState.bars.sales = ep04Bar(ctx, ctx.root, { x: 1000, base: 440, w: 170, fill: "var(--colour-amber)", label: "sales" });
  ep04SdState.bars.margin = ep04Bar(ctx, ctx.root, { x: 1260, base: 440, w: 170, fill: "var(--colour-lime-gold)", label: "margin" });
  ep04SdShow(0);
  ep04SdState.group = ctx.el("g", {});
  const today = ep04SdStop(0);
  const cut = ep04SdStop(-5);
  const line = (key, label, s, y) => ep04Sum(ctx, key, [`${label}:\u00A0`, tbMoney(s.sales), "×", tbNum(s.margin_per_policy, 2), "=", tbMoney(s.margin)], { x: 800, y, size: 38 });
  ep04SdState.sums = [line("ep04t", "today", today, 540), line("ep04c", "price −5%", cut, 600)];
}

/** Episode 4, scene 6. */
export const ep04Scene6 = {
  id: "ep04-s6",
  title: "Move the price",
  kind: "film",
  setup: ep04SdSetup,
  beats: [
    {
      caption: "Your turn. Move the price change from −5% to +5% and watch conversion, sales and margin on new business. Reach both ends.",
      run: async (ctx) => {
        await ctx.ask({ type: "slider", root: ep04SdState.group, prompt: "Price change", x1: 200, x2: 1400, y: 640, min: -5, max: 5, step: 1, value: 0,
          format: ep04SdSign, onChange: ep04SdShow, until: (v, visited) => visited.has(-5) && visited.has(5), answer: -5 });
      },
      more: `Each stop is worked from the elasticity of ${tbNum(ep04SdSl.elasticity, 0)}. At ${ep04SdSign(-1)}: factor ${tbNum(ep04SdStop(-1).factor, 3)}, conversion ${tbPct(ep04SdSl.base_conversion_pct, 2)} × ${tbNum(ep04SdStop(-1).factor, 3)} = ${tbPct(ep04SdStop(-1).conversion_pct, 2)}, sales ${tbMoney(ep04SdSl.quotes)} × ${tbPct(ep04SdStop(-1).conversion_pct, 2)} = ${tbMoney(ep04SdStop(-1).sales)}. Margin per policy is the price less 30% running costs less claims per policy of ${tbNum(ep04SdSl.loss_cost, 2)}; at today's price ${tbNum(ep04SdSl.avg_premium, 2)} × 0.70 = ${tbNum(ep04SdStop(0).after_costs, 2)}, less ${tbNum(ep04SdSl.loss_cost, 2)} = ${tbNum(ep04SdStop(0).margin_per_policy, 2)}.`,
    },
    {
      caption: `Each 1% of price moves sales about 3% the other way. A 5% cut wins ${tbMoney(ep04SdSl.extra_sales_at_cut)} more sales but loses ${tbMoney(ep04SdSl.margin_lost_at_cut)} of margin: a thinner margin on more policies.`,
      run: async (ctx) => {
        ep04SdState.group.replaceChildren();
        ep04SdShow(-5);
        for (const sum of ep04SdState.sums) await sum.build(ctx);
      },
      more: `Today: ${tbMoney(ep04SdStop(0).sales)} × ${tbNum(ep04SdStop(0).margin_per_policy, 2)} = ${tbMoney(ep04SdStop(0).margin)}. At −5%: ${tbMoney(ep04SdStop(-5).sales)} × ${tbNum(ep04SdStop(-5).margin_per_policy, 2)} = ${tbMoney(ep04SdStop(-5).margin)}. The cut adds ${tbMoney(ep04SdSl.extra_sales_at_cut)} sales (${tbMoney(ep04SdStop(-5).sales)} − ${tbMoney(ep04SdStop(0).sales)}), but each policy earns ${tbNum(ep04SdStop(0).margin_per_policy - ep04SdStop(-5).margin_per_policy, 2)} less, so margin falls by ${tbMoney(ep04SdSl.margin_lost_at_cut)}. This is one year of new business only and the ${tbNum(ep04SdSl.elasticity, 0)} is illustrative. It shows the trade, not a price to set.`,
    },
  ],
};

const ep04D3State = { group: null, sums: [] };
const ep04D3Options = [
  { id: "yes", label: `Yes: ${tbNum(ep04Y.extra_pct, 1)}% more sales means more margin`, x: 200, y: 440, width: 1200, height: 66 },
  { id: "no", label: "No: every young-driver policy would then lose money", x: 200, y: 520, width: 1200, height: 66 },
  { id: "book", label: "Yes: the rest of the book still makes a margin", x: 200, y: 600, width: 1200, height: 66 },
];
const ep04D3Hints = {
  yes: `More sales only help if each one earns something. Work out the margin per policy at the new price: ${tbMoney(ep04Y.price)} − costs − ${tbMoney(ep04Y.loss_cost)}.`,
  book: "Segments are priced and watched separately. Selling more of a policy that loses money does not become acceptable because other segments pay for it.",
};

/** Decision 3 picture: three tiles about young drivers; the arithmetic is hidden. */
function ep04D3Setup(ctx) {
  const tiles = [["Young drivers: price", tbMoney(ep04YoungPrice), "premium", 120, 440], ["Claims per policy", tbMoney(ep04Y.loss_cost), "claims", 590, 440], ["Margin after 30% costs", tbMoney(ep04Y.margin_now), "profit", 1060, 420]];
  for (const [label, value, tone, x, w] of tiles) tbTile(ctx, ctx.root, { x, y: 110, w, h: 140, label, value, tone, size: 54 });
  const line = (key, pieces, y, tone = "claims") => ep04Sum(ctx, key, pieces, { x: 800, y, size: 38, tone });
  ep04D3State.sums = [
    line("ep04y1", ["after the cut:\u00A0", tbMoney(ep04Y.price), "−", tbMoney(ep04Y.costs), "−", tbMoney(ep04Y.loss_cost), "=", tbMoney(ep04Y.margin)], 350),
    line("ep04y2", ["before:\u00A0", tbMoney(ep04Y.sales_now), "×", tbMoney(ep04Y.margin_now), "=", tbMoney(ep04Y.total_now)], 410, "profit"),
    line("ep04y3", ["after:\u00A0", tbMoney(ep04Y.sales), "×", tbMoney(ep04Y.margin), "=", tbMoney(ep04Y.total)], 470),
  ];
  ep04D3State.group = ctx.el("g", {});
}

/** Episode 4, decision 3. */
export const ep04Decision3 = {
  id: "ep04-d3",
  title: "Chasing volume",
  kind: "decision",
  setup: ep04D3Setup,
  beats: [
    {
      caption: `A rival has cut young-driver prices. Sales propose a 5% cut to win ${tbNum(ep04Y.extra_pct, 1)}% more sales at elasticity ${tbNum(ep04SdSl.elasticity, 0)}. Should the cut go ahead?`,
      run: async (ctx) => {
        for (;;) {
          ep04D3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04D3State.group, prompt: "Cut young-driver prices 5%?", options: ep04D3Options, answer: "no" });
          if (chosen === "no") return;
          ctx.hint(ep04D3Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `After the cut: ${tbMoney(ep04Y.price)} − ${tbMoney(ep04Y.costs)} − ${tbMoney(ep04Y.loss_cost)} = ${tbMoney(ep04Y.margin)} per policy. ${tbMoney(ep04Y.sales_now)} sales earned ${tbMoney(ep04Y.total_now)}; ${tbMoney(ep04Y.sales)} sales lose ${tbMoney(-ep04Y.total)}.`,
      run: async (ctx) => {
        ep04D3State.group.replaceChildren();
        for (const sum of ep04D3State.sums) await sum.build(ctx);
      },
      more: `Young drivers pay ${tbMoney(ep04YoungPrice)}, claims cost ${tbMoney(ep04Y.loss_cost)} per policy and running costs are 30% of price, so the margin is ${tbMoney(ep04YoungPrice)} − ${tbMoney(ep04YoungPrice * 0.3)} − ${tbMoney(ep04Y.loss_cost)} = ${tbMoney(ep04Y.margin_now)}. A 5% cut gives ${tbMoney(ep04Y.price)}; costs of 30% are ${tbMoney(ep04Y.costs)}; margin ${tbMoney(ep04Y.margin)}. Out of every ${tbMoney(ep04Y.sales_now)} sales today, the cut brings ${tbNum(ep04Y.factor, 3)} × ${tbMoney(ep04Y.sales_now)} = ${tbMoney(ep04Y.sales)}, each losing ${tbMoney(-ep04Y.margin)}. Chasing volume with price in a segment with no margin to give is the classic trap.`,
    },
  ],
};

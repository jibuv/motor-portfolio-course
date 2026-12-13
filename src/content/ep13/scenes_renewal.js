/**
 * scenes_renewal.js — Episode 13, scene 8 and decision 3. What a new-business discount does to
 * margin, the UK's 2022 pricing practices rule (renewal prices may not exceed the equivalent
 * new-business price), the renewal discount and its dead weight, and the choice of whether to
 * discount to win customers you plan to price up later.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbStack } from "../shared/tiny_book_draw.js";
import { ep13Backdrop, ep13Dots, ep13Sum, ep13Tag } from "./ep13_world.js";

const ep13P = bibleFigures.ep13.pricing;
const ep13NCv = bibleFigures.ep13.customer_value;
const ep13Ret = ep13NCv.cases[0].retention_pct;
const ep13Unit = 1.4;
const ep13S8 = { split: null, rule: null, bar: null, dead: null, sums: [], tag: null };

/** Scene 8 picture: three hidden layers (margin split, the rule, the renewal discount). */
function ep13S8Setup(ctx) {
  ep13Backdrop(ctx);
  ep13S8.split = ctx.el("g", {});
  sceneText(ctx, ep13S8.split, `A ${ep13P.discount_pct}% new-business discount: premium ${tbMoney(ep13P.new_price)}`, 800, 150, { anchor: "middle", size: 38 });
  ep13S8.stack = tbStack(ctx, ep13S8.split, { x: 250, y: 230, w: 1100, h: 80, parts: [
    { label: "Claims", value: bibleFigures.ep13.claims, tone: "claims" },
    { label: "Running costs", value: bibleFigures.ep13.costs, tone: "expense" },
    { label: "Left: the margin", value: ep13P.margin_year1, tone: "profit" }] });
  ep13S8.sums = [ep13Sum(ctx, "s8a", [String(ep13NCv.margin), "−", String(ep13P.discount), "=", String(ep13P.margin_year1)], { x: 620, y: 520, size: 52 })];
  ep13S8.rule = ctx.el("g", { style: "opacity: 0" });
  ep13Tag(ctx, ep13S8.rule, "UK, 2022: a renewal price may not exceed the equivalent new-business price", 800, 130, { size: 26, tone: "plan" });
  const x0 = 420;
  sceneText(ctx, ep13S8.rule, "New-business price", x0 - 20, 242, { anchor: "end", size: 28 });
  ctx.el("rect", { x: x0, y: 200, width: ep13P.new_price * ep13Unit, height: 60, rx: 10, style: "fill: var(--tone-premium)" }, ep13S8.rule);
  sceneText(ctx, ep13S8.rule, tbMoney(ep13P.new_price), x0 + ep13P.new_price * ep13Unit + 20, 244, { size: 32, tone: "premium" });
  sceneText(ctx, ep13S8.rule, "Renewal price", x0 - 20, 372, { anchor: "end", size: 28 });
  ep13S8.bar = ctx.el("rect", { x: x0, y: 330, width: 0, height: 60, rx: 10, style: "fill: var(--tone-profit)" }, ep13S8.rule);
  ep13S8.over = ctx.el("rect", { x: x0 + ep13P.new_price * ep13Unit, y: 330, width: (ep13NCv.premium - ep13P.new_price) * ep13Unit, height: 60, style: "fill: none; stroke: var(--tone-claims); stroke-width: 3; stroke-dasharray: 8 6; opacity: 0" }, ep13S8.rule);
  ep13S8.limit = ctx.el("line", { x1: x0 + ep13P.new_price * ep13Unit, y1: 180, x2: x0 + ep13P.new_price * ep13Unit, y2: 420, style: "stroke: var(--colour-amber); stroke-width: 4; opacity: 0" }, ep13S8.rule);
  ep13S8.no = sceneText(ctx, ep13S8.rule, `${tbMoney(ep13NCv.premium)} is not allowed`, x0 + ep13NCv.premium * ep13Unit + 24, 374, { size: 30, tone: "claims" });
  ep13S8.no.style.opacity = "0";
  ep13S8.dead = ctx.el("g", { style: "opacity: 0" });
  const stay = ep13P.stay_anyway;
  ep13Dots(ctx, ep13S8.dead, 330, 170, 0, stay, false);
  ep13Dots(ctx, ep13S8.dead, 330, 170, stay, 100, true);
  sceneText(ctx, ep13S8.dead, `${stay} would stay anyway, ${100 - stay} would leave`, 330, 380, { anchor: "middle", size: 26 });
  sceneText(ctx, ep13S8.dead, `A renewal discount of ${tbMoney(ep13P.discount)} for all who renew`, 720, 190, { size: 30, tone: "plan" });
  ep13S8.deadSum = ep13Sum(ctx, "s8d", [String(stay), "×", String(ep13P.discount), "=", tbMoney(ep13P.dead_weight)], { x: 720, y: 300, size: 56, tone: "claims" });
  sceneText(ctx, ep13S8.dead, "given to customers who were staying anyway", 720, 360, { size: 28 });
}

/** Episode 13, scene 8. */
export const ep13Scene8 = {
  id: "ep13-s8",
  title: "Discounts and the renewal rule",
  kind: "film",
  setup: ep13S8Setup,
  beats: [
    {
      caption: `A ${ep13P.discount_pct}% new-business discount takes ${tbMoney(ep13P.discount)} off the price. Claims and costs stay put, so year-one margin falls from ${ep13NCv.margin} to ${ep13P.margin_year1}.`,
      run: async (ctx) => { await ep13S8.stack.show(450); await ep13S8.sums[0].build(ctx); },
      more: `Premium ${tbMoney(ep13NCv.premium)} less ${ep13P.discount_pct}% is ${tbMoney(ep13NCv.premium)} − ${tbMoney(ep13P.discount)} = ${tbMoney(ep13P.new_price)}. The customer's claims (${tbMoney(bibleFigures.ep13.claims)}) and running costs (${tbMoney(bibleFigures.ep13.costs)}) do not fall with the price, so the whole discount comes out of the margin: ${ep13NCv.margin} − ${ep13P.discount} = ${ep13P.margin_year1}.`,
    },
    {
      caption: "In the UK, since 2022, a renewal price may not exceed the equivalent new-business price. Staying customers cannot be charged more than a new customer would pay.",
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep13S8.split, 300), sceneFadeOut(ctx, ep13S8.sums[0].drawing.group, 300)]);
        await sceneFadeIn(ctx, ep13S8.rule, 400);
        await ctx.animate(ep13S8.bar, [{ width: "0px" }, { width: `${ep13P.new_price * ep13Unit}px` }], { duration: 900, easing: "ease-out" });
        ep13S8.bar.setAttribute("width", ep13P.new_price * ep13Unit);
        await sceneFadeIn(ctx, ep13S8.limit, 200);
        await sceneFadeIn(ctx, ep13S8.over, 300);
        await sceneFadeIn(ctx, ep13S8.no, 300);
      },
      more: "This is a dated example from one market: the UK's pricing practices rules for home and motor insurance, in force from 2022. The aim was to end renewal prices rising above what a new customer would be offered for the same cover. Other markets handle it differently, so always check the rules where you trade. The effect for a pricing plan is simple: a discount given to win a customer cannot be recovered by pricing that customer up later.",
    },
    {
      caption: `A renewal discount cuts the price to keep a customer. Of 100 due to renew, ${ep13P.stay_anyway} would stay anyway, so ${tbMoney(ep13P.discount)} off for all gives away ${tbMoney(ep13P.dead_weight)} to people already staying.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13S8.rule, 300);
        await sceneFadeIn(ctx, ep13S8.dead, 500);
        await ep13S8.deadSum.build(ctx);
      },
      more: `At ${ep13Ret}% retention, ${ep13P.stay_anyway} of every 100 customers renew without any discount. Giving all of them ${tbMoney(ep13P.discount)} costs ${ep13P.stay_anyway} × ${tbMoney(ep13P.discount)} = ${tbMoney(ep13P.dead_weight)} before the discount keeps a single extra customer. It only pays if it saves enough of the ${100 - ep13P.stay_anyway} who would leave. Targeting the discount at customers likely to leave, within the renewal rule, wastes less.`,
    },
  ],
};

const ep13D3Options = [
  { id: "yes", label: "Yes: win them cheap, raise the price at renewal", x: 200, y: 400, width: 1200, height: 76 },
  { id: "no", label: "No: price new and renewing the same; discount only if it pays", x: 200, y: 490, width: 1200, height: 76 },
  { id: "deeper", label: "Yes, and discount deeper to win even more volume", x: 200, y: 580, width: 1200, height: 76 },
];
const ep13D3Hints = {
  yes: `The rise back to ${tbMoney(ep13NCv.premium)} is exactly what the rule bars. If the price cannot go up, the margin stays at ${ep13P.margin_year1} a year. Work out the value on that.`,
  deeper: `A deeper discount cuts the margin further. At ${ep13P.held_margin} a year the value is already far below ${tbMoney(ep13P.base_value)}.`,
};
const ep13D3State = { group: null, result: null };

/** Ask until the learner declines to rely on a later price rise. */
async function ep13D3Ask(ctx) {
  for (;;) {
    ep13D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep13D3State.group, prompt: "Discount at new business, price up later?", options: ep13D3Options, answer: "no" });
    if (chosen === "no") return;
    ctx.hint(ep13D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 13, decision 3. */
export const ep13Decision3 = {
  id: "ep13-d3",
  title: "Win cheap, price up later?",
  kind: "decision",
  setup: (ctx) => {
    ep13Backdrop(ctx);
    sceneText(ctx, ctx.root, "Marketing: \"Win them at a discount, then raise the price at renewal.\"", 800, 110, { anchor: "middle", size: 32 });
    ep13Tag(ctx, ctx.root, `Win at ${tbMoney(ep13P.new_price)} (${ep13P.discount_pct}% off)`, 460, 220, { size: 28, tone: "premium" });
    ep13Tag(ctx, ctx.root, `Renew at ${tbMoney(ep13NCv.premium)}`, 1140, 220, { size: 28, tone: "plan" });
    ep13Tag(ctx, ctx.root, `Full price: value ${tbMoney(ep13P.base_value)} at ${ep13Ret}% retention`, 800, 320, { size: 28, tone: "profit" });
    ep13D3State.group = ctx.el("g", {});
    ep13D3State.result = ctx.el("g", { style: "opacity: 0" });
    [["Full price", ep13P.base_value, "premium"], ["Hoped: price up later", ep13P.hoped_value, "plan"], [`Rule: price stays at ${tbMoney(ep13P.new_price)}`, ep13P.held_value, "claims"]].forEach(([label, v, tone], i) => {
      const y = 380 + i * 92;
      sceneText(ctx, ep13D3State.result, label, 560, y + 42, { anchor: "end", size: 28 });
      ctx.el("rect", { x: 580, y, width: v * 1.5, height: 60, rx: 10, style: `fill: var(--tone-${tone})` }, ep13D3State.result);
      sceneText(ctx, ep13D3State.result, tbMoney(v), 600 + v * 1.5, y + 44, { size: 32, tone });
    });
  },
  beats: [
    {
      caption: `Marketing proposes winning customers at ${tbMoney(ep13P.new_price)}, ${ep13P.discount_pct}% off, and raising them to ${tbMoney(ep13NCv.premium)} at renewal. Where renewals may not exceed the new price, is that sound?`,
      run: (ctx) => ep13D3Ask(ctx),
    },
    {
      caption: `Once the price cannot rise, margin stays ${ep13P.margin_year1} a year: ${ep13P.margin_year1} ÷ ${tbNum(1 - ep13Ret / 100, 2)} − ${ep13NCv.acquisition_cost} = ${tbMoney(ep13P.held_value)}, not ${tbMoney(ep13P.base_value)}. Matching full price needs ${tbNum(ep13P.multiple, 1)} times the customers.`,
      run: async (ctx) => { ep13D3State.group.replaceChildren(); await sceneFadeIn(ctx, ep13D3State.result, 600); },
      more: `Even the hoped-for plan is worth less than full price: ${ep13P.margin_year1} in year one, then ${tbMoney(ep13P.later_stream)} from later years, less ${ep13NCv.acquisition_cost} = ${tbMoney(ep13P.hoped_value)}, and it assumes nobody leaves when the price jumps. With the price held, ${tbMoney(ep13P.held_value)} each means 100 customers are worth ${tbMoney(ep13P.per_100_held)}, against ${tbMoney(ep13P.per_100_full)} at full price: ${tbMoney(ep13P.per_100_full)} ÷ ${tbMoney(ep13P.held_value)} = ${tbNum(ep13P.multiple, 1)} times as many customers to catch up. Buying customers on the hope of later price rises is a trap.`,
    },
  ],
};

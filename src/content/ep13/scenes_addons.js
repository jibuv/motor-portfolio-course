/**
 * scenes_addons.js — Episode 13, scenes 6 and 7 and decision 2. Add-ons (price, take-up, where
 * the price goes, ancillary income and contribution, the effect on customer value), then fair
 * value: how much of an add-on's price comes back to the customer, and a poor-value add-on.
 * Add-on figures are stated, simulated illustrations (figures_ep13.py).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum } from "../shared/tiny_book_draw.js";
import { ep13Backdrop, ep13Sum, ep13Tag } from "./ep13_world.js";

const ep13Ad = bibleFigures.ep13.addons;
const ep13QCv = bibleFigures.ep13.customer_value;
const ep13QA = ep13QCv.cases[0];
const ep13Key = ep13Ad.rows.find((r) => r.key === "key");
const ep13QRowY = (i) => 235 + i * 98;
const ep13S6 = { rows: [], stacks: null, money: null, totals: null, sums: [], head: [] };

/** Scene 6 picture: four add-on rows in layers, all hidden. */
function ep13S6Setup(ctx) {
  ep13Backdrop(ctx);
  const head = (t, x, anchor, tone) => { const n = sceneText(ctx, ctx.root, t, x, 160, { anchor, size: 24, tone, cls: "scene-note" }); n.style.opacity = "0"; return n; };
  ep13S6.head = [head("Add-on", 80, "start"), head("Price a year", 520, "middle"), head("Customers who buy", 840, "middle")];
  ep13S6.stacks = ctx.el("g", { style: "opacity: 0" });
  ep13S6.money = ctx.el("g", { style: "opacity: 0" });
  ep13S6.rows = ep13Ad.rows.map((r, i) => {
    const y = ep13QRowY(i);
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, r.name, 80, y + 12, { size: 32 });
    sceneText(ctx, g, tbMoney(r.price), 520, y + 12, { anchor: "middle", size: 36, tone: "premium" });
    sceneText(ctx, g, `${r.take_pct}%  (${tbMoney(r.buyers)})`, 840, y + 12, { anchor: "middle", size: 30 });
    let x = 1000;
    for (const [v, tone] of [[r.paid_pct, "claims"], [r.cost_pct, "expense"], [r.contribution_pct, "profit"]]) {
      const w = v * 5.4;
      ctx.el("rect", { x, y: y - 22, width: w - 4, height: 50, rx: 8, style: `fill: var(--tone-${tone})` }, ep13S6.stacks);
      sceneText(ctx, ep13S6.stacks, `${v}%`, x + w / 2 - 2, y + 12, { anchor: "middle", size: 26 });
      x += w;
    }
    sceneText(ctx, ep13S6.money, tbMoney(r.income), 1210, y + 12, { anchor: "end", size: 32, tone: "premium" });
    sceneText(ctx, ep13S6.money, tbMoney(r.contribution), 1480, y + 12, { anchor: "end", size: 32, tone: "profit" });
    return g;
  });
  const key = [["Paid out in claims", "claims", 1000], ["Running costs", "expense", 1230], ["Left for us", "profit", 1420]];
  ep13S6.legend = ctx.el("g", { style: "opacity: 0" });
  key.forEach(([t, tone, x]) => {
    ctx.el("circle", { cx: x + 10, cy: 150, r: 9, style: `fill: var(--tone-${tone})` }, ep13S6.legend);
    sceneText(ctx, ep13S6.legend, t, x + 28, 160, { size: 22 });
  });
  ep13S6.mhead = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep13S6.mhead, "Ancillary income", 1210, 160, { anchor: "end", size: 24, cls: "scene-note" });
  sceneText(ctx, ep13S6.mhead, "Contribution", 1480, 160, { anchor: "end", size: 24, cls: "scene-note" });
  ep13S6.totals = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep13S6.totals, "All add-ons", 80, 640, { size: 32 });
  sceneText(ctx, ep13S6.totals, tbMoney(ep13Ad.income), 1210, 640, { anchor: "end", size: 34, tone: "premium" });
  sceneText(ctx, ep13S6.totals, tbMoney(ep13Ad.contribution), 1480, 640, { anchor: "end", size: 34, tone: "profit" });
  ctx.el("line", { x1: 80, y1: 600, x2: 1500, y2: 600, style: "stroke: var(--colour-paper); stroke-width: 2; opacity: 0.5" }, ep13S6.totals);
  const yearly = ep13QCv.margin + ep13Ad.per_policy;
  ep13S6.sums = [
    ep13Sum(ctx, "s6a", [tbMoney(ep13Ad.contribution), "÷", tbMoney(ep13Ad.policies), "=", tbNum(ep13Ad.per_policy_1dp, 1)], { x: 460, y: 230, size: 50 }),
    ep13Sum(ctx, "s6b", [String(ep13QCv.margin), "+", String(ep13Ad.per_policy), "=", String(yearly)], { x: 560, y: 320, size: 50 }),
    ep13Sum(ctx, "s6c", [String(yearly), "×", tbNum(ep13QA.expected_years, 0), "−", String(ep13QCv.acquisition_cost), "=", tbMoney(ep13Ad.value_with)], { x: 440, y: 410, size: 50 }),
  ];
  ep13S6.gain = ep13Tag(ctx, ctx.root, `+${tbMoney(ep13Ad.value_gain)} on a value of ${tbMoney(ep13QA.value)}`, 800, 520, { size: 36, tone: "profit" });
  ep13S6.gain.style.opacity = "0";
}

/** Episode 13, scene 6. */
export const ep13Scene6 = {
  id: "ep13-s6",
  title: "Add-ons",
  kind: "film",
  setup: ep13S6Setup,
  beats: [
    {
      caption: `An add-on is extra cover sold with the policy: breakdown, legal expenses, courtesy car, key cover. Here they cost ${tbMoney(ep13Key.price)} to ${tbMoney(ep13Ad.rows[0].price)} a year; ${Math.min(...ep13Ad.rows.map((r) => r.take_pct))}% to ${Math.max(...ep13Ad.rows.map((r) => r.take_pct))}% of customers buy each.`,
      run: async (ctx) => { for (const h of ep13S6.head) await sceneFadeIn(ctx, h, 200); for (const r of ep13S6.rows) await sceneFadeIn(ctx, r, 400); },
      more: `These add-on figures are a stated illustration, not market data. Of the ${tbMoney(ep13Ad.policies)} policies in force, ${ep13Ad.rows[0].take_pct}% buy breakdown cover: ${tbMoney(ep13Ad.policies)} × ${ep13Ad.rows[0].take_pct}% = ${tbMoney(ep13Ad.rows[0].buyers)} buyers paying ${tbMoney(ep13Ad.rows[0].price)} each. Add-ons need a plain explanation, because customers should know what they are paying for.`,
    },
    {
      caption: `Each add-on's price goes three ways: claims paid out, running costs, and what is left, the contribution. Breakdown pays out ${ep13Ad.rows[0].paid_pct}%; key cover only ${ep13Key.paid_pct}%.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep13S6.legend, 250); await sceneFadeIn(ctx, ep13S6.stacks, 700); },
      more: `Breakdown: of each ${ep13Ad.rows[0].price}, ${ep13Ad.rows[0].paid_pct}% (${tbNum(ep13Ad.rows[0].price * ep13Ad.rows[0].paid_pct / 100, 2)}) is paid out, ${ep13Ad.rows[0].cost_pct}% goes on running costs, and ${ep13Ad.rows[0].contribution_pct}% is the contribution. The three shares add to 100%. Key cover leaves much more, ${ep13Key.contribution_pct}%, precisely because it pays so little out.`,
    },
    {
      caption: `Money from add-ons is ancillary income: ${tbMoney(ep13Ad.income)} here, of which ${tbMoney(ep13Ad.contribution)} is contribution after claims and costs.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13S6.stacks, 300); await sceneFadeOut(ctx, ep13S6.legend, 300);
        await sceneFadeIn(ctx, ep13S6.mhead, 250); await sceneFadeIn(ctx, ep13S6.money, 500); await sceneFadeIn(ctx, ep13S6.totals, 500);
      },
      more: `Ancillary income is money earned on top of the motor premium, here from add-ons. Per add-on it is buyers × price, for example ${tbMoney(ep13Ad.rows[0].buyers)} × ${tbMoney(ep13Ad.rows[0].price)} = ${tbMoney(ep13Ad.rows[0].income)}. The contribution is what is left after the claims paid out and the running costs: ${tbMoney(ep13Ad.rows[0].income)} − ${tbMoney(ep13Ad.rows[0].paid_out)} − ${tbMoney(ep13Ad.rows[0].running_costs)} = ${tbMoney(ep13Ad.rows[0].contribution)}. The four contributions add to ${tbMoney(ep13Ad.contribution)}.`,
    },
    {
      caption: `Spread over ${tbMoney(ep13Ad.policies)} policies that is about ${ep13Ad.per_policy} each a year. Added to the margin it lifts value at ${ep13QA.retention_pct}% retention from ${tbMoney(ep13QA.value)} to ${tbMoney(ep13Ad.value_with)}.`,
      run: async (ctx) => {
        await Promise.all([ep13S6.rows, [ep13S6.money, ep13S6.totals, ep13S6.mhead]].flat().concat(ep13S6.head).map((n) => sceneFadeOut(ctx, n, 300)));
        for (const s of ep13S6.sums) await s.build(ctx);
        await sceneFadeIn(ctx, ep13S6.gain, 500);
      },
      more: `${tbMoney(ep13Ad.contribution)} ÷ ${tbMoney(ep13Ad.policies)} = ${tbNum(ep13Ad.per_policy_1dp, 1)}, about ${ep13Ad.per_policy} per policy a year. The yearly margin becomes ${ep13QCv.margin} + ${ep13Ad.per_policy} = ${ep13QCv.margin + ep13Ad.per_policy}. Over ${tbNum(ep13QA.expected_years, 0)} expected years that is ${tbMoney((ep13QCv.margin + ep13Ad.per_policy) * 5)}, less ${ep13QCv.acquisition_cost} = ${tbMoney(ep13Ad.value_with)}. Add-ons are a real part of a customer's value, which is why they are tempting to push.`,
    },
  ],
};

const ep13S7 = { rows: [], earn: null, ring: null };

/** Scene 7 picture: for each add-on, the share paid back (bar) and what we earn a sale (hidden). */
function ep13S7Setup(ctx) {
  ep13Backdrop(ctx);
  sceneText(ctx, ctx.root, "Paid back to customers, per 100 of price", 800, 140, { anchor: "middle", size: 30, cls: "scene-note" });
  ep13S7.rows = ep13Ad.rows.map((r, i) => {
    const y = 235 + i * 100;
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, r.name, 80, y + 12, { size: 32 });
    ctx.el("rect", { x: 440, y: y - 22, width: r.paid_pct * 8, height: 50, rx: 8, style: `fill: var(--tone-${r.key === "key" ? "claims" : "premium"})` }, g);
    sceneText(ctx, g, tbNum(r.paid_pct, 0), 460 + r.paid_pct * 8, y + 12, { size: 34, tone: r.key === "key" ? "claims" : "premium" });
    return g;
  });
  ep13S7.earn = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep13S7.earn, "We earn per sale", 1280, 140, { anchor: "middle", size: 24, cls: "scene-note" });
  ep13Ad.rows.forEach((r, i) => sceneText(ctx, ep13S7.earn, tbMoney(r.per_sale), 1280, 247 + i * 100, { anchor: "middle", size: 38, tone: "profit" }));
  ep13S7.ring = ctx.el("rect", { x: 60, y: 235 + 300 - 52, width: 1480, height: 84, rx: 20, style: "fill: none; stroke: var(--colour-amber); stroke-width: 4; opacity: 0" });
}

/** Episode 13, scene 7. */
export const ep13Scene7 = {
  id: "ep13-s7",
  title: "Fair value",
  kind: "film",
  setup: ep13S7Setup,
  beats: [
    {
      caption: `Fair value means customers get reasonable value for the price. One simple check: how much of each 100 comes back as claims, from ${ep13Key.paid_pct} for key cover to ${ep13Ad.rows[2].paid_pct} for courtesy car.`,
      run: async (ctx) => { for (const r of ep13S7.rows) await sceneFadeIn(ctx, r, 450); },
      more: `Fair value is a test of whether a product, or an add-on, is worth its price to the people who buy it. Regulators in several markets ask firms to show it. The share paid back in claims is only one simple measure: cover limits, how easy claims are, and what the customer could buy elsewhere also count. A low share is a prompt to look closer, not a verdict.`,
    },
    {
      caption: `Key cover pays back least, ${ep13Key.paid_pct} in 100, yet earns us ${tbMoney(ep13Key.per_sale)} a sale, second only to legal expenses. Earning well on poor value is a fair-value warning sign.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep13S7.earn, 500); await sceneFadeIn(ctx, ep13S7.ring, 500); },
      more: `Per sale we keep the price times the contribution share: key cover ${ep13Key.price} × ${ep13Key.contribution_pct}% = ${tbNum(ep13Key.price * ep13Key.contribution_pct / 100, 2)}, about ${ep13Key.per_sale}. Legal expenses keep ${ep13Ad.rows[1].per_sale}, breakdown ${ep13Ad.rows[0].per_sale}, courtesy car ${ep13Ad.rows[2].per_sale}. The product that returns least to customers is among the most profitable to sell, which is exactly where fair-value questions arise.`,
    },
  ],
};

const ep13D2Options = [
  { id: "keep", label: "Keep selling it as it is: it earns well", x: 200, y: 400, width: 1200, height: 76 },
  { id: "review", label: "Review it: widen the cover, cut the price or withdraw it", x: 200, y: 490, width: 1200, height: 76 },
  { id: "push", label: "Sell it to more customers by adding it to every quote", x: 200, y: 580, width: 1200, height: 76 },
];
const ep13D2Hints = {
  keep: `Earning well is not the test. Customers get back only ${ep13Key.paid_pct} of every 100 they pay; ask whether that is reasonable value.`,
  push: "Selling a poor-value add-on to more customers multiplies the problem. Fix the product first, and make sure customers choose it knowingly.",
};
const ep13D2State = { group: null, fixes: null };

/** Ask until the learner chooses to review. */
async function ep13D2Ask(ctx) {
  for (;;) {
    ep13D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep13D2State.group, prompt: "What do you do with key cover?", options: ep13D2Options, answer: "review" });
    if (chosen === "review") return;
    ctx.hint(ep13D2Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 13, decision 2. */
export const ep13Decision2 = {
  id: "ep13-d2",
  title: "Earns well, pays back little",
  kind: "decision",
  setup: (ctx) => {
    ep13Backdrop(ctx);
    sceneText(ctx, ctx.root, "Key cover", 800, 120, { anchor: "middle", size: 44 });
    ep13Tag(ctx, ctx.root, `Price ${tbMoney(ep13Key.price)} a year`, 360, 230, { size: 28, tone: "premium" });
    ep13Tag(ctx, ctx.root, `Pays back ${ep13Key.paid_pct} in every 100`, 800, 230, { size: 28, tone: "claims" });
    ep13Tag(ctx, ctx.root, `We earn ${tbMoney(ep13Key.per_sale)} a sale`, 1240, 230, { size: 28, tone: "profit" });
    ep13D2State.group = ctx.el("g", {});
    ep13D2State.fixes = ctx.el("g", { style: "opacity: 0" });
    ["Widen what it covers", "Lower the price", "Or stop selling it"].forEach((t, i) => ep13Tag(ctx, ep13D2State.fixes, t, 360 + i * 440, 480, { size: 30, tone: "plan" }));
  },
  beats: [
    {
      caption: `Key cover earns ${tbMoney(ep13Key.per_sale)} a sale but pays back only ${ep13Key.paid_pct} of every 100 of price. What do you do?`,
      run: (ctx) => ep13D2Ask(ctx),
    },
    {
      caption: "Review it. A high contribution on poor value is a fair-value problem. Widen the cover, lower the price or stop selling it, and record why.",
      run: async (ctx) => { ep13D2State.group.replaceChildren(); await sceneFadeIn(ctx, ep13D2State.fixes, 500); },
      more: `Raising the share paid back from ${ep13Key.paid_pct} towards the other add-ons' ${ep13Ad.rows[1].paid_pct} to ${ep13Ad.rows[2].paid_pct} costs us contribution: that is the price of fair value. The alternative is a product customers feel poorly served by, which can bring unhappy customers, lower retention and regulatory attention. The review also records the decision, so it can be explained later.`,
    },
  ],
};

/**
 * scenes_watch.js — Episode 9, scene 6, decision 3 and scene 7: watching the rules (a year of
 * quotes split into straight through, referred and declined; referrals split by overrides; a
 * trickle of leakage), a reading of a high override rate, and fraud at the gate: four types and
 * their red flags.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbArrow } from "../shared/tiny_book_draw.js";
import { ep09Card } from "./ep09_world.js";

const ep09M = bibleFigures.ep09.monitoring;
const ep09W = 1300;
const ep09S6State = { stages: [], drift: null };

/** A horizontal block of the quote bar, with its label below. */
function ep09Block(ctx, parent, x, y, w, colour, label, sub) {
  ctx.el("rect", { x, y, width: Math.max(4, w - 3), height: 60, rx: 6, style: `fill: ${colour}` }, parent);
  if (label) sceneText(ctx, parent, label, x + w / 2, y + 96, { anchor: "middle", size: 24 });
  if (sub) sceneText(ctx, parent, sub, x + w / 2, y + 126, { anchor: "middle", size: 22 }).style.fill = colour;
}

/** Scene 6 picture: the year's quotes, the referral split, the leakage, a drift note. */
function ep09S6Setup(ctx) {
  const x0 = 150;
  const q = ep09M.quotes;
  const decW = (ep09M.declined / q) * ep09W;
  const refW = (ep09M.referred / q) * ep09W;
  const stage0 = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, stage0, `${tbMoney(q)} quotes in the year (referrals and leakage illustrative)`, x0, 110, { size: 24, cls: "scene-note" });
  ep09Block(ctx, stage0, x0, 130, ep09W - decW - refW, "var(--colour-teal)", "straight through", "");
  const stage1 = ctx.el("g", { style: "opacity: 0" });
  ep09Block(ctx, stage1, x0 + ep09W - decW - refW, 130, refW, "var(--colour-amber)", "", "");
  ep09Block(ctx, stage1, x0 + ep09W - decW, 130, decW, "var(--colour-ember)", "", "");
  sceneText(ctx, stage1, `referred ${tbMoney(ep09M.referred)}: ${tbPct(ep09M.referral_rate_pct)}`, x0 + ep09W, 230, { anchor: "end", size: 24 }).style.fill = "var(--colour-amber)";
  sceneText(ctx, stage1, `declined ${tbMoney(ep09M.declined)}: ${tbPct(ep09M.decline_rate_pct)}`, x0 + ep09W, 262, { anchor: "end", size: 24 }).style.fill = "var(--colour-ember)";
  const stage2 = ctx.el("g", { style: "opacity: 0" });
  const ow = (ep09M.overridden / ep09M.referred) * 800;
  sceneText(ctx, stage2, `the ${tbMoney(ep09M.referred)} referrals`, x0, 320, { size: 24, cls: "scene-note" });
  ep09Block(ctx, stage2, x0, 340, ow, "var(--colour-plum)", `overridden: accepted ${tbMoney(ep09M.overridden)}`, `${tbPct(ep09M.override_rate_pct, 0)}`);
  ep09Block(ctx, stage2, x0 + ow, 340, 800 - ow, "var(--colour-amber)", `upheld ${tbMoney(ep09M.referred - ep09M.overridden)}`, "");
  const stage3 = ctx.el("g", { style: "opacity: 0" });
  for (let i = 0; i < 7; i += 1) ctx.el("circle", { cx: 1060 + (i % 4) * 46, cy: 360 + Math.floor(i / 4) * 46, r: 14, style: "fill: var(--colour-ember)" }, stage3);
  sceneText(ctx, stage3, `leaked: ${tbMoney(ep09M.leaked)} policies`, 1150, 480, { anchor: "middle", size: 24 }).style.fill = "var(--colour-ember)";
  sceneText(ctx, stage3, `${tbPct(ep09M.leakage_pct)} of ${tbMoney(ep09M.should_decline)} it should stop`, 1150, 510, { anchor: "middle", size: 22 });
  ep09S6State.stages = [stage0, stage1, stage2, stage3];
  ep09S6State.drift = ctx.el("g", { style: "opacity: 0" });
  ["Cars change", "Fraud adapts", "Data improves", "Outcomes must stay fair"].forEach((text, i) => {
    sceneText(ctx, ep09S6State.drift, text, 230 + i * 380, 620, { anchor: "middle", size: 28, tone: "plan" });
  });
}

/** Episode 9, scene 6. */
export const ep09Scene6 = {
  id: "ep09-s6",
  title: "Watching the rules",
  kind: "film",
  setup: ep09S6Setup,
  beats: [
    {
      caption: `Rules need watching. Decline rate: ${tbMoney(ep09M.declined)} of ${tbMoney(ep09M.quotes)} quotes, ${tbPct(ep09M.decline_rate_pct)}. Referral rate: ${tbMoney(ep09M.referred)} of ${tbMoney(ep09M.quotes)}, ${tbPct(ep09M.referral_rate_pct)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep09S6State.stages[0], 400); await sceneFadeIn(ctx, ep09S6State.stages[1], 400); },
      more: `Decline rate = declines ÷ quotes = ${tbMoney(ep09M.declined)} ÷ ${tbMoney(ep09M.quotes)} = ${tbPct(ep09M.decline_rate_pct)}. Referral rate = ${tbMoney(ep09M.referred)} ÷ ${tbMoney(ep09M.quotes)} = ${tbPct(ep09M.referral_rate_pct)}. Watch both by rule, by segment and by channel, daily or weekly: a sudden jump usually means a data feed or a form has changed, not the customers.`,
    },
    {
      caption: `An override is an underwriter setting a rule's outcome aside. ${tbMoney(ep09M.overridden)} of ${tbMoney(ep09M.referred)} referrals were accepted: ${tbPct(ep09M.override_rate_pct, 0)}. The rule and the experts disagree.`,
      run: (ctx) => sceneFadeIn(ctx, ep09S6State.stages[2], 500),
      more: `Override rate = ${tbMoney(ep09M.overridden)} ÷ ${tbMoney(ep09M.referred)} = ${tbPct(ep09M.override_rate_pct, 0)}. Overrides are healthy in small numbers: judgement catches what a rule cannot. When most referrals are overridden, either the rule is too wide and wastes underwriters' time, or the overrides are too generous; compare the loss ratio of overridden business with the rest to find out which.`,
    },
    {
      caption: `Rule leakage is business a rule should have stopped but did not: here ${tbMoney(ep09M.leaked)} policies, found later in claims checks. Missing data and false answers let it through.`,
      run: (ctx) => sceneFadeIn(ctx, ep09S6State.stages[3], 500),
      more: `Leakage = leaked ÷ (stopped + leaked) = ${tbMoney(ep09M.leaked)} ÷ ${tbMoney(ep09M.should_decline)} = ${tbPct(ep09M.leakage_pct)}. It is found by looking back: claims files, data checks after the sale, audits of quotes. Each leaked policy carries the rule's 110% loss ratio into the book, so leakage quietly undoes the rule's benefit.`,
    },
    {
      caption: "Rules drift out of date as cars, fraud and data change, and a rule can treat customers unfairly. Review every rule's results on a fixed timetable.",
      run: (ctx) => sceneFadeIn(ctx, ep09S6State.drift, 500),
    },
  ],
};

const ep09D3Options = [
  { id: "review", label: "Review the rule: too wide, or overrides too loose?", x: 200, y: 330, width: 1200, height: 80 },
  { id: "ban", label: "Ban overrides: the rule is the rule", x: 200, y: 430, width: 1200, height: 80 },
  { id: "ignore", label: "Leave it: overrides are the underwriters' call", x: 200, y: 530, width: 1200, height: 80 },
];
const ep09D3Hints = {
  ban: "Overrides exist because judgement sees what a rule cannot. Banning them hides the question.",
  ignore: "A rate that high is a signal about the rule. Somebody has to find out who is right.",
};
const ep09D3State = { group: null };

/** Ask until the learner chooses to review. */
async function ep09D3Ask(ctx) {
  for (;;) {
    ep09D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep09D3State.group, prompt: "What do you do?", options: ep09D3Options, answer: "review" });
    if (chosen === "review") return;
    ctx.hint(ep09D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 9, decision 3. */
export const ep09Decision3 = {
  id: "ep09-d3",
  title: "Most referrals overridden",
  kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `Underwriters accepted ${tbMoney(ep09M.overridden)} of ${tbMoney(ep09M.referred)} referrals: ${tbPct(ep09M.override_rate_pct, 0)} overridden`, 800, 190, { anchor: "middle", size: 34 });
    ep09D3State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Underwriters override ${tbPct(ep09M.override_rate_pct, 0)} of a rule's referrals. What do you do?`,
      run: (ctx) => ep09D3Ask(ctx),
    },
    {
      caption: "Review it: compare the loss ratio of overridden business with the rest. If it runs well, narrow the rule; if badly, tighten the overrides.",
      run: async (ctx) => {
        ep09D3State.group.replaceChildren();
        const parts = [0, 1, 2].map(() => ctx.el("g", { style: "opacity: 0" }));
        ctx.el("rect", { x: 500, y: 260, width: 600, height: 80, rx: 16, class: "tb-panel" }, parts[0]);
        sceneText(ctx, parts[0], "loss ratio: overridden vs the rest", 800, 310, { anchor: "middle", size: 30 });
        [["runs well", "narrow the rule", "profit", 420, 0], ["runs badly", "tighten the overrides", "claims", 1180, 1]].forEach(([a, b, tone, x, i]) => {
          const g = parts[i + 1];
          tbArrow(ctx, g, 800 + (x - 800) * 0.3, 345, x, 430, tone);
          sceneText(ctx, g, a, x, 480, { anchor: "middle", size: 30, tone });
          sceneText(ctx, g, `→ ${b}`, x, 530, { anchor: "middle", size: 34, tone });
        });
        for (const g of parts) await sceneFadeIn(ctx, g, 450);
      },
    },
  ],
};

const ep09Frauds = [
  ["Misrepresentation", ["a false or missing answer at quote:", "wrong address, undeclared main driver"]],
  ["Application fraud", ["deliberate deception to get cover:", "false identity, invented history"]],
  ["Ghost broking", ["fake sellers of insurance, often online:", "cheap policies that are forged or cancelled"]],
  ["Staged claim", ["a crash caused or invented for a payout:", "early claims, many injuries, linked people"]],
];
const ep09S7State = { cards: [], rule: null };

/** Scene 7 picture: four fraud cards in a grid and a closing rule. */
function ep09S7Setup(ctx) {
  ep09S7State.cards = ep09Frauds.map(([title, lines], i) => ep09Card(ctx, ctx.root,
    { x: 110 + (i % 2) * 700, y: 90 + Math.floor(i / 2) * 230, w: 680, h: 200, title, lines, tone: "var(--colour-ember)", size: 26 }));
  ep09S7State.rule = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep09S7State.rule, "Red flags → look closer → counter-fraud team. Never accuse on a hunch.", 800, 615, { anchor: "middle", size: 30, tone: "plan" });
}

/** Episode 9, scene 7. */
export const ep09Scene7 = {
  id: "ep09-s7",
  title: "Fraud at the gate",
  kind: "film",
  setup: ep09S7Setup,
  beats: [
    {
      caption: "Misrepresentation is a false or incomplete answer at quote, such as a wrong address or an undeclared main driver. It buys a price the risk does not deserve.",
      run: (ctx) => sceneFadeIn(ctx, ep09S7State.cards[0], 400),
    },
    {
      caption: "Application fraud is deliberate deception to get cover at all, or far more cheaply: a false identity, a borrowed licence, an invented claims history.",
      run: (ctx) => sceneFadeIn(ctx, ep09S7State.cards[1], 400),
    },
    {
      caption: "Ghost broking: fraudsters pose as sellers of insurance and sell forged or quickly cancelled policies, often cheaply online. Their customers may drive uninsured.",
      run: (ctx) => sceneFadeIn(ctx, ep09S7State.cards[2], 400),
      more: "Signs at the gate include many policies sharing one email address, phone number or payment card, details that change soon after the sale, and policies cancelled within days. The customers are often victims too: they believe they are insured. Spotting the pattern protects them as well as the book.",
    },
    {
      caption: "A staged claim is a crash caused or invented on purpose for a payout. Red flags: a claim soon after the start, several injury claims, linked people.",
      run: (ctx) => sceneFadeIn(ctx, ep09S7State.cards[3], 400),
    },
    {
      caption: "Red flags are prompts to look closer, not proof. Pass them to the counter-fraud team, keep honest customers moving, and never decline or accuse on a hunch.",
      run: (ctx) => sceneFadeIn(ctx, ep09S7State.rule, 500),
      more: "The portfolio manager's part is to make sure the gate collects the right data, that flags reach the counter-fraud specialists quickly, and that what they find comes back as rule changes. Treating every flagged customer as guilty harms honest people and is unfair; most flags have innocent explanations.",
    },
  ],
};

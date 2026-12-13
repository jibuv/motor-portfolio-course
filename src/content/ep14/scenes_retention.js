/**
 * scenes_retention.js — Episode 14, decision 3 and scene 7. The reinsurer offers a higher
 * retention (0.5m xs 1.5m) for a lower price: the learner decides how to judge it, then the
 * average year and the bad year (the 2.5m claim falling into both towers) play out. Scene 7: the
 * renewal pack the portfolio manager sends, and the episode's three rules.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { ep14Backdrop, ep14Mil, ep14LayerName, ep14Tone, ep14Tower, ep14Column, ep14Drop, ep14Paint } from "./ep14_world.js";

const ep14R = bibleFigures.ep14.retention_offer;
const ep14RRe = bibleFigures.scenarios.reinsurance;
const ep14RLimit = bibleFigures.ep14.hail.claim_limit;
const ep14RNow = ep14LayerName(ep14RRe.limit, ep14RRe.retention);
const ep14ROffer = ep14LayerName(ep14R.limit, ep14R.retention);
const ep14D3Answer = "test";
const ep14D3Options = [
  { id: "yes", label: "Yes: the saving goes straight to profit" },
  { id: "test", label: "Test it on an average year and a bad year" },
  { id: "low", label: "No: always buy the lowest retention" },
].map((o, i) => ({ ...o, x: 200, y: 420 + i * 88, width: 1200, height: 76 }));
const ep14D3Hints = {
  yes: `Part of the saving comes back as claims you now keep: expected recoveries fall by ${tbMoney(ep14R.extra_expected_kept)}. And in a bad year?`,
  low: "Cover is not free: buying it too low pays the reinsurer a margin on claims the book could easily bear.",
};
const ep14D3State = { group: null, cols: [], nets: [], lines: [] };

/** Two towers (now and offered) with the 2.5m claim ready to fall, the offer's facts, hidden lines. */
function ep14D3Setup(ctx) {
  ep14Backdrop(ctx);
  const towers = [[ep14RRe.retention, ep14RRe.limit, `Now: ${ep14RNow}`, 150], [ep14R.retention, ep14R.limit, `Offered: ${ep14ROffer}`, 450]];
  ep14D3State.cols = towers.map(([ret, lim, title, x], i) => {
    const tower = ep14Tower(ctx, ctx.root, { x, base: 380, w: 220, scale: 100, max: 2.5e6, ticks: i === 0 ? [0, 1e6, 2e6] : [],
      bands: [{ from: 0, to: ret, label: "", tone: ep14Tone.you }, { from: ret, to: ret + lim, label: "", tone: ep14Tone.re }] });
    for (const band of tower.bands) band.style.opacity = "1";
    sceneText(ctx, ctx.root, title, x + 110, 104, { anchor: "middle", size: 26 });
    const column = ep14Column(ctx, ctx.root, { x: x + 40, base: 380, w: 140, scale: 100, claim: ep14RRe.claim, cuts: [ret, ret + lim] });
    column.group.style.opacity = "0";
    const net = i === 0 ? ep14RRe.net : ep14R.big_net;
    const node = sceneText(ctx, ctx.root, `net ${ep14Mil(net)}`, x + 110, 420, { anchor: "middle", size: 28, tone: i === 0 ? "you" : "breach" });
    node.style.opacity = "0";
    ep14D3State.nets[i] = node;
    return column;
  });
  [
    `Price ${tbMoney(ep14R.old_price)} → ${tbMoney(ep14R.price)}: saves ${tbMoney(ep14R.saving)}`,
    `Expected recoveries ${tbMoney(ep14R.old_expected_recoveries)} → ${tbMoney(ep14R.expected_recoveries)}`,
    `Limit: one claim at most ${tbMoney(ep14RLimit)} net`,
  ].forEach((text, i) => sceneText(ctx, ctx.root, text, 760, 180 + i * 64, { size: 30, tone: i === 2 ? "plan" : undefined }));
  ep14D3State.lines = [
    [`Average year: ${tbMoney(ep14R.saving)} − ${tbMoney(ep14R.extra_expected_kept)} = +${tbMoney(ep14R.average_gain)}`, "ok"],
    [`Bad year: ${tbMoney(ep14R.saving)} − ${tbMoney(ep14R.big_extra_kept)} = ${tbMoney(ep14R.bad_year_change)}`, "breach"],
    [`One claim costs ${tbMoney(ep14R.big_net)} net: over the limit`, "breach"],
  ].map(([text, tone], i) => {
    const node = sceneText(ctx, ctx.root, text, 760, 500 + i * 64, { size: 30, tone });
    node.style.opacity = "0";
    return node;
  });
  ep14D3State.group = ctx.el("g", { class: "ep14-d3-choice" });
}

/** Ask until the learner chooses to test the offer. */
async function ep14D3Ask(ctx) {
  for (;;) {
    ep14D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep14D3State.group, prompt: "How do you judge the offer?",
      options: ep14D3Options, answer: ep14D3Answer });
    if (chosen === ep14D3Answer) return;
    ctx.hint(ep14D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 14, decision 3. */
export const ep14Decision3 = {
  id: "ep14-d3",
  title: "Raise the retention?",
  kind: "decision",
  setup: ep14D3Setup,
  beats: [
    {
      caption: `The reinsurer offers ${ep14ROffer} instead of ${ep14RNow}: the price falls from ${tbMoney(ep14R.old_price)} to ${tbMoney(ep14R.price)}. Raise the retention to save premium?`,
      run: (ctx) => ep14D3Ask(ctx),
    },
    {
      caption: `Average year: you save ${tbMoney(ep14R.saving)} but keep ${tbMoney(ep14R.extra_expected_kept)} more of expected claims. Better by ${tbMoney(ep14R.saving)} − ${tbMoney(ep14R.extra_expected_kept)} = ${tbMoney(ep14R.average_gain)}: a small gain.`,
      run: async (ctx) => { ep14D3State.group.replaceChildren(); await sceneFadeIn(ctx, ep14D3State.lines[0], 400); },
      more: `The layer is cheaper because it pays less: expected recoveries fall from ${tbMoney(ep14R.old_expected_recoveries)} to ${tbMoney(ep14R.expected_recoveries)}. So of the ${tbMoney(ep14R.saving)} saved, ${tbMoney(ep14R.extra_expected_kept)} comes back as claims you pay yourself. On average the book is ${tbMoney(ep14R.average_gain)} a year better off.`,
    },
    {
      caption: `Bad year: the ${ep14Mil(ep14RRe.claim)} claim recovers only ${ep14Mil(ep14R.big_recovery)}, costs ${ep14Mil(ep14R.big_net)} net, over the limit, and the year ends ${tbMoney(-ep14R.bad_year_change)} worse. Keep the ${ep14Mil(ep14RRe.retention, 0)} retention.`,
      run: async (ctx) => {
        for (const [i, column] of ep14D3State.cols.entries()) {
          await ep14Drop(ctx, column, 700);
          const tones = [ep14Tone.you, ep14Tone.re, ep14Tone.you];
          for (const [k, slice] of column.slices.entries()) await ep14Paint(ctx, slice, tones[k], 250);
          await sceneFadeIn(ctx, ep14D3State.nets[i], 250);
        }
        await sceneFadeIn(ctx, ep14D3State.lines[1], 300);
        await sceneFadeIn(ctx, ep14D3State.lines[2], 300);
      },
      more: {
        title: "The bad year",
        text: [
          `Now: the ${tbMoney(ep14RRe.claim)} claim recovers ${tbMoney(ep14RRe.recovery)} and costs you ${tbMoney(ep14RRe.net)}. Offered: the layer pays only from ${tbMoney(ep14R.retention)} to ${tbMoney(ep14R.retention + ep14R.limit)}, so it recovers ${tbMoney(ep14R.big_recovery)} and the claim costs ${tbMoney(ep14R.big_net)}.`,
          `That year: ${tbMoney(ep14R.saving)} saved − ${tbMoney(ep14R.big_extra_kept)} more kept = ${tbMoney(ep14R.bad_year_change)}. And ${tbMoney(ep14R.big_net)} breaks the one-claim limit of ${tbMoney(ep14RLimit)}.`,
          "A higher retention can be right for a book with capital to spare and a stable claims record; the test is always the bad year against appetite, not the saving alone.",
        ],
      },
    },
  ],
};

const ep14RenewalCards = ["Large-loss history", "Exposure by region", "Young-driver mix", "Growth plans", "Claims inflation"];
const ep14RenewState = { folder: null, cards: [], rules: [] };

/** Scene 7: five cards waiting on the left, a folder on the right, three rules below. */
function ep14RenewSetup(ctx) {
  ep14Backdrop(ctx);
  ep14RenewState.folder = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 1040, y: 150, width: 420, height: 320, rx: 18, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-teal); stroke-width: 4" }, ep14RenewState.folder);
  sceneText(ctx, ep14RenewState.folder, "To the reinsurers", 1250, 200, { anchor: "middle", size: 28, tone: "re" });
  ep14RenewState.cards = ep14RenewalCards.map((text, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: 140, y: 110 + i * 70, width: 380, height: 54, rx: 10, style: "fill: #2A3A4E; stroke: var(--colour-amber); stroke-width: 2" }, g);
    sceneText(ctx, g, text, 330, 146 + i * 70, { anchor: "middle", size: 26 });
    return g;
  });
  ep14RenewState.rules = ["Manage net", "Stay within appetite", "Keep capital in view"].map((text, i) => {
    const node = sceneText(ctx, ctx.root, text, 300 + i * 500, 590, { anchor: "middle", size: 36, tone: ["you", "ok", "capital"][i] });
    node.style.opacity = "0";
    return node;
  });
}

/** Episode 14, scene 7. */
export const ep14Scene7 = {
  id: "ep14-s7",
  title: "The renewal",
  kind: "film",
  setup: ep14RenewSetup,
  beats: [
    {
      caption: "At the renewal, reinsurers price on what you tell them: large-loss history, exposure by region, the young-driver mix, growth plans and claims inflation.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14RenewState.folder, 300);
        for (const [i, card] of ep14RenewState.cards.entries()) {
          await sceneFadeIn(ctx, card, 200);
          const to = `translate(968px, ${137 - 10 * i}px) scale(0.8)`;
          await ctx.animate(card, [{ transform: "translate(0px, 0px)" }, { transform: to }], { duration: 500, easing: "ease-in-out" });
          card.style.transform = to;
        }
      },
      more: "The portfolio manager supplies the book's side of the story: every large claim and how it developed, where the cars are, how the mix is moving, what growth is planned and what claims inflation is doing. Reinsurers who trust the data price with less of a margin for doubt; surprises at the next renewal cost more.",
    },
    {
      caption: "The vault sets the book's limits. Manage the net result, stay within the risk appetite statement, and keep the capital the book uses in view.",
      run: async (ctx) => { for (const rule of ep14RenewState.rules) await sceneFadeIn(ctx, rule, 400); },
    },
  ],
};

/**
 * scenes_growth.js — Episode 14, decision 2: distribution proposes 1,000 more policies, all in the
 * hail region. The learner tests the proposal against the risk appetite statement; the reveal
 * works out the region's new share and the next hailstorm's net cost.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct } from "../shared/tiny_book_draw.js";
import { ep14Backdrop } from "./ep14_world.js";
import { ep14LimitCard, ep14Lamp } from "./scenes_appetite.js";

const ep14G = bibleFigures.ep14.hail;
const ep14GCover = `${tbMoney(ep14G.cover_limit)} xs ${tbMoney(ep14G.cover_retention)}`;
const ep14D2Answer = "breach";
const ep14D2Options = [
  { id: "premium", label: "Yes: it brings in more premium" },
  { id: "breach", label: "No: it breaks two of the limits" },
  { id: "covered", label: "Yes: reinsurance covers big losses" },
].map((o, i) => ({ ...o, x: 200, y: 420 + i * 88, width: 1200, height: 76 }));
const ep14D2Hints = {
  premium: "Premium is not the test. Work out the region's share of policies, and what the next hailstorm would cost net.",
  covered: `The per-claim layer never sees hail claims, and the event cover stops at ${tbMoney(ep14G.cover_limit)}.`,
};
const ep14D2State = { card: null, facts: null, group: null, lines: [] };

/** The proposal, the facts the learner needs, the card (compact), and hidden reveal lines. */
function ep14D2Setup(ctx) {
  ep14Backdrop(ctx);
  ep14D2State.facts = ctx.el("g", {});
  const facts = [
    [`Proposal: ${tbMoney(ep14G.extra_pif)} more policies, all in the hail region`, "plan"],
    [`Region today: ${tbMoney(ep14G.now.region_pif)} of ${tbMoney(ep14G.now.book_pif)} policies (limit ${ep14G.region_limit_pct}%)`, undefined],
    [`A hailstorm damages ${ep14G.damage_pct}% of the region's cars at ${tbMoney(ep14G.avg_claim)} each`, undefined],
    [`Event cover ${ep14GCover}; one event at most ${tbMoney(ep14G.event_limit)} net`, undefined],
  ];
  facts.forEach(([text, tone], i) => sceneText(ctx, ep14D2State.facts, text, 120, 120 + i * 60, { size: i === 0 ? 32 : 28, tone }));
  ep14D2State.card = ep14LimitCard(ctx, 840, 330);
  ep14D2State.lines = [
    `Region: ${tbMoney(ep14G.grown.region_pif)} of ${tbMoney(ep14G.grown.book_pif)} = ${tbPct(ep14G.grown.share_pct)}, over ${ep14G.region_limit_pct}%`,
    `Next storm: ${tbMoney(ep14G.grown.claims)} claims × ${tbMoney(ep14G.avg_claim)} = ${tbMoney(ep14G.grown.gross)}`,
    `Cover pays ${tbMoney(ep14G.grown.recovery)}; you keep ${tbMoney(ep14G.grown.net)}, over ${tbMoney(ep14G.event_limit)}`,
  ].map((text, i) => {
    const node = sceneText(ctx, ctx.root, text, 80, 400 + i * 70, { size: 28, tone: i === 1 ? "claims" : "breach" });
    node.style.opacity = "0";
    return node;
  });
  ep14D2State.group = ctx.el("g", { class: "ep14-d2-choice" });
}

/** Ask until the learner sees the breach. */
async function ep14D2Ask(ctx) {
  for (;;) {
    ep14D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep14D2State.group, prompt: "Is the proposal within appetite?",
      options: ep14D2Options, answer: ep14D2Answer });
    if (chosen === ep14D2Answer) return;
    ctx.hint(ep14D2Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 14, decision 2. */
export const ep14Decision2 = {
  id: "ep14-d2",
  title: "Growth in the hail region",
  kind: "decision",
  setup: ep14D2Setup,
  beats: [
    {
      caption: `Distribution proposes ${tbMoney(ep14G.extra_pif)} more policies through a partner, all in the hail region. Check it against the risk appetite statement. Is it within appetite?`,
      run: (ctx) => ep14D2Ask(ctx),
    },
    {
      caption: `${tbMoney(ep14G.grown.region_pif)} of ${tbMoney(ep14G.grown.book_pif)} is ${tbPct(ep14G.grown.share_pct)}, over the limit. The next storm costs ${tbMoney(ep14G.grown.gross)}; the cover stops at ${tbMoney(ep14G.grown.recovery)}, so you keep ${tbMoney(ep14G.grown.net)}. Two limits broken.`,
      run: async (ctx) => {
        ep14D2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep14D2State.card.group, 300);
        for (const node of ep14D2State.lines) await sceneFadeIn(ctx, node, 300);
        await ep14Lamp(ctx, ep14D2State.card.lamps[2], false);
        await ep14Lamp(ctx, ep14D2State.card.lamps[3], false);
      },
      more: {
        title: "Testing growth against appetite",
        text: [
          `Region share: ${tbMoney(ep14G.now.region_pif)} + ${tbMoney(ep14G.extra_pif)} = ${tbMoney(ep14G.grown.region_pif)} policies out of ${tbMoney(ep14G.now.book_pif)} + ${tbMoney(ep14G.extra_pif)} = ${tbMoney(ep14G.grown.book_pif)}: ${tbPct(ep14G.grown.share_pct)}, over the ${ep14G.region_limit_pct}% limit.`,
          `Next hailstorm: ${ep14G.damage_pct}% of ${tbMoney(ep14G.grown.region_pif)} = ${tbMoney(ep14G.grown.claims)} claims; × ${tbMoney(ep14G.avg_claim)} = ${tbMoney(ep14G.grown.gross)}. The event cover pays at most ${tbMoney(ep14G.cover_limit)}, so you keep ${tbMoney(ep14G.grown.gross)} − ${tbMoney(ep14G.grown.recovery)} = ${tbMoney(ep14G.grown.net)}, over the ${tbMoney(ep14G.event_limit)} limit.`,
          "The fix is not necessarily 'no': spread the growth across regions, or buy more event cover and charge its cost to the new business, then test again.",
        ],
      },
    },
  ],
};

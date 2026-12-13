/**
 * scenes_week.js — Episode 4, decision 4: "Volumes fell 15% this week: price, market or system?"
 * Six tiles of evidence (our quotes, the usual week, conversion, our rank, requests to all
 * insurers, quotes per 100 requests); the learner diagnoses, then the three checks are named.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { ep04Say } from "./ep04_world.js";

const ep04W = bibleFigures.ep04.week;
const ep04D4State = { group: null, tiles: {}, checks: null };
const ep04D4Options = [
  { id: "price", label: "Price: a rival has undercut us", x: 200, y: 440, width: 1200, height: 66 },
  { id: "market", label: "Market: fewer people are asking for quotes", x: 200, y: 520, width: 1200, height: 66 },
  { id: "system", label: "System: our quote engine is failing", x: 200, y: 600, width: 1200, height: 66 },
];
const ep04D4Hints = {
  price: `Our rank is still ${tbNum(ep04W.rank, 0)} and conversion ${tbPct(ep04W.conversion_pct, 1)}. A rival's cut would push our rank down and conversion with it.`,
  system: `Quotes per 100 requests are ${tbNum(ep04W.quote_rate_pct, 1)}, as usual. A failing system would turn requests away, so that figure would drop.`,
};

/** Decision 4 picture: six evidence tiles and three check labels (hidden). */
function ep04D4Setup(ctx) {
  const tile = (key, label, value, x, y) => { ep04D4State.tiles[key] = tbTile(ctx, ctx.root, { x, y, w: 440, h: 135, label, value, tone: "premium", size: 54 }); };
  tile("this", "Our quotes, this week", tbMoney(ep04W.this_week), 100, 105);
  tile("usual", "A usual week", tbMoney(ep04W.usual), 580, 105);
  tile("conv", "Our conversion", tbPct(ep04W.conversion_pct, 1), 1060, 105);
  tile("rank", "Our rank on the site", tbNum(ep04W.rank, 0), 100, 260);
  tile("market", "All requests (usual = 100)", tbNum(ep04W.market_index, 0), 580, 260);
  tile("system", "Quotes per 100 requests", tbNum(ep04W.quote_rate_pct, 1), 1060, 260);
  ep04D4State.checks = ctx.el("g", { style: "opacity: 0" });
  [["price check", 320, "amber"], ["market check", 800, "lime-gold"], ["system check", 1280, "teal"]].forEach(([text, x, colour]) => {
    ep04Say(ctx, ep04D4State.checks, text, x, 440, { size: 30, anchor: "middle", colour });
  });
  ep04D4State.group = ctx.el("g", {});
}

/** Episode 4, decision 4. */
export const ep04Decision4 = {
  id: "ep04-d4",
  title: "Volumes fell this week",
  kind: "decision",
  setup: ep04D4Setup,
  beats: [
    {
      caption: `Volumes fell ${tbNum(-ep04W.change_pct, 0)}% this week: ${tbMoney(ep04W.this_week)} quotes against a usual ${tbMoney(ep04W.usual)}. Look at the evidence. Is it price, market or system?`,
      run: async (ctx) => {
        for (;;) {
          ep04D4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04D4State.group, prompt: "Price, market or system?", options: ep04D4Options, answer: "market" });
          if (chosen === "market") return;
          ctx.hint(ep04D4Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `Requests to all insurers fell ${tbNum(-ep04W.market_change_pct, 0)}% too (${tbNum(ep04W.market_index, 0)} against 100), and our rank and conversion held. It is the market, not our price: no cut needed.`,
      run: async (ctx) => {
        ep04D4State.group.replaceChildren();
        for (const [key, colour] of [["rank", "amber"], ["conv", "amber"], ["market", "lime-gold"], ["system", "teal"]]) {
          ep04D4State.tiles[key].group.querySelector("rect").style.stroke = `var(--colour-${colour})`;
        }
        await sceneFadeIn(ctx, ep04D4State.checks, 500);
      },
      more: `${tbMoney(ep04W.this_week)} ÷ ${tbMoney(ep04W.usual)} − 1 = ${tbPct(ep04W.change_pct, 1)}, the same as the all-requests figure, ${tbNum(ep04W.market_index, 0)} − 100 = ${tbNum(ep04W.market_change_pct, 0)}. Fewer people asked for prices, so every insurer saw fewer quotes. Our share of what was asked is unchanged: rank ${tbNum(ep04W.rank, 0)}, conversion ${tbPct(ep04W.conversion_pct, 1)}. Cutting price would not bring the missing shoppers back; it would only lower the price of the sales we already make.`,
    },
    {
      caption: "Check in order. Price: did our rank or conversion move? Market: did requests fall everywhere? System: did quotes per request drop? Then act on the cause.",
      run: (ctx) => ctx.wait(500),
      more: `A fall in volume has three usual causes, and each shows in a different number. Price shows in rank and conversion: a rival's cut sends them down. The market shows in requests to all insurers: if they fell by the same share, the cause is outside the company. A system fault shows in quotes per request: a broken form or rating error turns requests away. Here only the market check moved, so the response is to wait and watch, not to cut price.`,
    },
  ],
};

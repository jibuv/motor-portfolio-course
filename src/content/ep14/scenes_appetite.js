/**
 * scenes_appetite.js — Episode 14, scene 6 and decision 2: the risk appetite statement as four
 * limits with lamps; concentration (one region's share of policies) and accumulation (a hailstorm
 * making many small claims at once) on a map of the book; an event cover; then a growth proposal
 * in that region to test against the limits.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct } from "../shared/tiny_book_draw.js";
import { ep14Backdrop, ep14Tone, ep14Mil } from "./ep14_world.js";

const ep14H = bibleFigures.ep14.hail;
const ep14HRe = bibleFigures.scenarios.reinsurance;
const ep14HCover = `${tbMoney(ep14H.cover_limit)} xs ${tbMoney(ep14H.cover_retention)}`;
/** The statement's four limits, in the order the lamps sit. */
export const ep14Limits = [
  "Net loss ratio: within its tolerance of plan",
  `One claim: at most ${tbMoney(ep14H.claim_limit)} net`,
  `One region: at most ${ep14H.region_limit_pct}% of policies`,
  `One weather event: at most ${tbMoney(ep14H.event_limit)} net`,
];

/**
 * The risk appetite statement card: a title and four limits, each with a lamp.
 *
 * @returns {{group: Element, lamps: Element[]}} The card.
 */
export function ep14LimitCard(ctx, x, y) {
  const group = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x, y, width: 660, height: 330, rx: 18, style: "fill: rgba(255,255,255,0.05); stroke: var(--colour-paper); stroke-width: 2" }, group);
  sceneText(ctx, group, "Risk appetite statement", x + 30, y + 50, { size: 30, tone: "plan" });
  const lamps = ep14Limits.map((text, i) => {
    const lamp = ctx.el("circle", { cx: x + 48, cy: y + 108 + i * 62, r: 15, style: "fill: rgba(255,255,255,0.15)" }, group);
    sceneText(ctx, group, text, x + 80, y + 117 + i * 62, { size: 25 });
    return lamp;
  });
  return { group, lamps };
}

/** Light a lamp green (within) or red (breached). */
export async function ep14Lamp(ctx, lamp, ok) {
  const colour = ok ? ep14Tone.ok : ep14Tone.breach;
  await ctx.animate(lamp, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 300 });
  lamp.style.fill = colour;
}

const ep14MapState = { note: null, card: null, dots: [], region: null, regionText: null, hail: null, hailText: null, event: null };

/** Scene 6: the card on the left; 85 dots (one per 100 policies) on the right, 20 in the region. */
function ep14MapSetup(ctx) {
  ep14Backdrop(ctx);
  ep14MapState.card = ep14LimitCard(ctx, 60, 110);
  const dotsPerRow = 17;
  const regionDots = ep14H.now.region_pif / 100;
  ep14MapState.dots = [];
  for (let i = 0; i < ep14H.now.book_pif / 100; i += 1) {
    const inRegion = i % dotsPerRow >= dotsPerRow - regionDots / 5 && Math.floor(i / dotsPerRow) < 5;
    const dot = ctx.el("circle", { cx: 820 + (i % dotsPerRow) * 40, cy: 230 + Math.floor(i / dotsPerRow) * 42, r: 13,
      style: "fill: var(--colour-paper); opacity: 0" });
    ep14MapState.dots.push({ dot, inRegion });
  }
  const left = 820 + (dotsPerRow - regionDots / 5) * 40 - 20;
  ep14MapState.region = ctx.el("rect", { x: left, y: 200, width: (regionDots / 5) * 40, height: 5 * 42 + 18, rx: 14,
    style: "fill: none; stroke: var(--colour-amber); stroke-width: 4; stroke-dasharray: 12 8; opacity: 0" });
  ep14MapState.regionText = sceneText(ctx, ctx.root, `one region: ${tbMoney(ep14H.now.region_pif)} of ${tbMoney(ep14H.now.book_pif)} = ${tbPct(ep14H.now.share_pct)}`, 820, 180, { size: 24, tone: "you" });
  ep14MapState.note = sceneText(ctx, ctx.root, "each dot = 100 policies", 820, 470, { size: 22, cls: "scene-note" });
  ep14MapState.hail = ctx.el("g", { style: "opacity: 0" });
  ctx.el("ellipse", { cx: left + 90, cy: 130, rx: 110, ry: 34, style: "fill: #7C8A9C" }, ep14MapState.hail);
  for (let k = 0; k < 12; k += 1) {
    ctx.el("line", { x1: left + 10 + k * 15, y1: 170 + (k % 3) * 8, x2: left + 4 + k * 15, y2: 186 + (k % 3) * 8, style: "stroke: #DCE8F5; stroke-width: 3" }, ep14MapState.hail);
  }
  ep14MapState.hailText = sceneText(ctx, ctx.root, `${tbMoney(ep14H.now.claims)} claims × ${tbMoney(ep14H.avg_claim)} = ${tbMoney(ep14H.now.gross)}`, 820, 520, { size: 28, tone: "claims" });
  ep14MapState.event = ctx.el("g", { style: "opacity: 0" });
  const w = 640 / ep14H.now.gross;
  ctx.el("rect", { x: 820, y: 560, width: ep14H.now.net * w - 4, height: 40, rx: 8, style: `fill: ${ep14Tone.you}` }, ep14MapState.event);
  ctx.el("rect", { x: 820 + ep14H.now.net * w, y: 560, width: ep14H.now.recovery * w, height: 40, rx: 8, style: `fill: ${ep14Tone.re}` }, ep14MapState.event);
  sceneText(ctx, ep14MapState.event, `you keep ${tbMoney(ep14H.now.net)}`, 820, 632, { size: 24, tone: "you" });
  sceneText(ctx, ep14MapState.event, `event cover pays ${tbMoney(ep14H.now.recovery)}`, 1460, 632, { anchor: "end", size: 24, tone: "re" });
  for (const node of [ep14MapState.regionText, ep14MapState.hailText, ep14MapState.note]) node.style.opacity = "0";
}

/** Episode 14, scene 6. */
export const ep14Scene6 = {
  id: "ep14-s6",
  title: "The risk appetite statement",
  kind: "film",
  setup: ep14MapSetup,
  beats: [
    {
      caption: "A risk appetite statement turns 'how much risk' into limits the board agrees. Here: the net loss ratio, one claim, one region and one weather event.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14MapState.card.group, 500);
        await ep14Lamp(ctx, ep14MapState.card.lamps[1], true);
      },
      more: `The appetite of the first episode said which customers the book wants; the risk appetite statement puts numbers on how much risk it may carry, and is reviewed every year. The one-claim limit is met today: the ${tbMoney(ep14HRe.claim)} claim cost ${tbMoney(ep14HRe.net)} net, exactly the ${tbMoney(ep14H.claim_limit)} allowed. The limits here are illustrations.`,
    },
    {
      caption: `Concentration: ${tbMoney(ep14H.now.region_pif)} of the Tiny Book's ${tbMoney(ep14H.now.book_pif)} policies sit in one region, ${tbPct(ep14H.now.share_pct)}, inside the ${ep14H.region_limit_pct}% limit. One storm there hits many cars at once.`,
      run: async (ctx) => {
        await Promise.all(ep14MapState.dots.map(({ dot }, i) => ctx.animate(dot, [{ opacity: 0 }, { opacity: 0.85 }], { duration: 250, delay: i * 6 })));
        for (const { dot, inRegion } of ep14MapState.dots) {
          dot.style.opacity = "0.85";
          if (inRegion) dot.style.fill = ep14Tone.you;
        }
        await sceneFadeIn(ctx, ep14MapState.region, 400);
        await sceneFadeIn(ctx, ep14MapState.note, 200);
        await sceneFadeIn(ctx, ep14MapState.regionText, 300);
        await ep14Lamp(ctx, ep14MapState.card.lamps[2], true);
      },
      more: `Concentration means too much of the book in one place or one kind of risk: one region, one car model, one partner. ${tbMoney(ep14H.now.region_pif)} ÷ ${tbMoney(ep14H.now.book_pif)} = ${tbPct(ep14H.now.share_pct)}, under the ${ep14H.region_limit_pct}% limit. The region and its share are illustrations.`,
    },
    {
      caption: `Accumulation: assume hail damages ${ep14H.damage_pct}% of those cars at ${tbMoney(ep14H.avg_claim)} each. That is ${tbMoney(ep14H.now.claims)} claims and ${tbMoney(ep14H.now.gross)} from one event, though no claim is large.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14MapState.hail, 500);
        for (const { dot, inRegion } of ep14MapState.dots) if (inRegion) dot.style.fill = "var(--tone-claims)";
        await sceneFadeIn(ctx, ep14MapState.hailText, 400);
      },
      more: `Accumulation is many claims from one cause adding up: a hailstorm, a flood, a freeze. ${ep14H.damage_pct}% of ${tbMoney(ep14H.now.region_pif)} cars = ${tbMoney(ep14H.now.claims)} claims; ${tbMoney(ep14H.now.claims)} × ${tbMoney(ep14H.avg_claim)} = ${tbMoney(ep14H.now.gross)}. Each claim is small, but together they are as large as a big injury claim. The damage rate and claim size are assumptions.`,
    },
    {
      caption: `No claim reaches the ${ep14Mil(ep14HRe.retention, 0)} retention, so the per-claim layer pays nothing. An event cover, ${ep14HCover}, pays ${tbMoney(ep14H.now.recovery)}: you keep ${tbMoney(ep14H.now.net)}, within the limit.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14MapState.event, 500);
        await ep14Lamp(ctx, ep14MapState.card.lamps[3], true);
      },
      more: `An excess-of-loss cover can apply per claim or per event. The per-event cover adds up every claim from one event: ${tbMoney(ep14H.now.gross)} − ${tbMoney(ep14H.cover_retention)} retention = ${tbMoney(ep14H.now.recovery)}, which is within its ${tbMoney(ep14H.cover_limit)} limit. You keep ${tbMoney(ep14H.now.gross)} − ${tbMoney(ep14H.now.recovery)} = ${tbMoney(ep14H.now.net)}, under the ${tbMoney(ep14H.event_limit)} event limit.`,
    },
  ],
};

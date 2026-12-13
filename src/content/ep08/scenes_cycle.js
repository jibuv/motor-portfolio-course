/**
 * scenes_cycle.js — Episode 8, scene 6, decision 3 and scene 7: the underwriting cycle as a
 * wave drawn across the stage (soft and hard phases lit in turn, two rivals placed on it),
 * signs of each market sorted by drag, and the sources of market intelligence and their limits.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";

const ep08WaveX0 = 110;
const ep08WaveX1 = 1490;
const ep08WaveMid = 360;
const ep08WaveAmp = 150;

/** The wave's y at stage x (one and a half cycles, illustrative). */
function ep08WaveY(x) {
  const t = (x - ep08WaveX0) / (ep08WaveX1 - ep08WaveX0);
  return ep08WaveMid - ep08WaveAmp * Math.sin(t * Math.PI * 3);
}

const ep08S6State = { wave: null, soft: null, hard: null, dots: [] };

/** A band over a stretch of the wave, with its name. */
function ep08Band(ctx, from, to, colour, label) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: from, y: 150, width: to - from, height: 420, rx: 12, style: `fill: ${colour}; opacity: 0.16` }, g);
  sceneText(ctx, g, label, (from + to) / 2, 140, { anchor: "middle", size: 30 }).style.fill = colour;
  return g;
}

/** Scene 6 picture: bands (hidden), the wave (hidden) and two rivals' dots (hidden). */
function ep08S6Setup(ctx) {
  const span = ep08WaveX1 - ep08WaveX0;
  ep08S6State.soft = ep08Band(ctx, ep08WaveX0 + span / 6, ep08WaveX0 + span / 2, "var(--colour-plum)", "soft market: prices falling");
  ep08S6State.hard = ep08Band(ctx, ep08WaveX0 + span / 2, ep08WaveX0 + (5 * span) / 6, "var(--colour-amber)", "hard market: prices rising");
  ctx.el("line", { class: "tb-axis", x1: ep08WaveX0, y1: 600, x2: ep08WaveX1, y2: 600 });
  sceneText(ctx, ctx.root, "years →", ep08WaveX1, 636, { anchor: "end", size: 22, cls: "scene-note" });
  sceneText(ctx, ctx.root, "market price level (illustrative, not real data)", ep08WaveX0, 636, { size: 22, cls: "scene-note" });
  const points = [];
  for (let x = ep08WaveX0; x <= ep08WaveX1; x += 10) points.push(`${x},${ep08WaveY(x).toFixed(1)}`);
  ep08S6State.wave = ctx.el("polyline", { points: points.join(" "), style: "fill: none; stroke: var(--colour-teal); stroke-width: 7; stroke-linecap: round; opacity: 0" });
  ep08S6State.dots = [["Rival A: chasing growth", ep08WaveX0 + span * 0.3, "var(--colour-ember)", -20, 90, "end"], ["Rival C: correcting", ep08WaveX0 + span * 0.64, "var(--colour-lime-gold)", 30, 60, "start"]].map(([label, x, colour, dx, dy, anchor]) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const y = ep08WaveY(x);
    ctx.el("circle", { cx: x, cy: y, r: 16, style: `fill: ${colour}` }, g);
    sceneText(ctx, g, label, x + dx, y + dy, { size: 26, anchor }).style.fill = colour;
    return g;
  });
}

/** Episode 8, scene 6. */
export const ep08Scene6 = {
  id: "ep08-s6",
  title: "The cycle",
  kind: "film",
  setup: ep08S6Setup,
  beats: [
    {
      caption: "Market prices move in long waves, the underwriting cycle: years of falling prices, then years of rising ones. This wave is an illustration, not real data.",
      run: async (ctx) => {
        await ctx.animate(ep08S6State.wave, [{ opacity: 1, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { duration: 1800, easing: "ease-in-out" });
        ep08S6State.wave.style.opacity = "1";
      },
      more: "The cycle comes from how insurers react to each other and to results. Good results attract growth and new money; insurers cut prices to win share; margins thin until claims overtake prices; losses force prices back up; good results return. A full turn often takes several years, and no two turns look alike, so the wave is a way of thinking, not a prediction.",
    },
    {
      caption: "A soft market: many insurers chasing growth, prices falling, margins thinning. Results worsen until losses force a turn.",
      run: (ctx) => sceneFadeIn(ctx, ep08S6State.soft, 600),
    },
    {
      caption: "A hard market: after losses, insurers push prices up and turn away risks they used to take. Margins recover, and growth looks tempting again.",
      run: (ctx) => sceneFadeIn(ctx, ep08S6State.hard, 600),
    },
    {
      caption: "Read rivals by where they stand: one cutting to chase growth, another correcting after losses. Following a chaser down is how a race to the bottom starts.",
      run: async (ctx) => { for (const dot of ep08S6State.dots) await sceneFadeIn(ctx, dot, 400); },
      more: "Ask of every rival move: is this insurer growing, or repairing? A rival chasing growth late in a soft market may be pricing below its claims and will correct later, often sharply. A rival raising prices may have seen claims we have not yet seen. Either way, the move is information about the rival before it is a reason to move our own price.",
    },
  ],
};

const ep08D3Items = [
  { id: "cutting", label: "Rivals cutting", x: 520, y: 130, width: 420, height: 64 },
  { id: "rising", label: "Prices rising", x: 1080, y: 130, width: 420, height: 64 },
  { id: "thin", label: "Margins thinning", x: 520, y: 210, width: 420, height: 64 },
  { id: "retreat", label: "Insurers retreat", x: 1080, y: 210, width: 420, height: 64 },
];
const ep08D3Targets = [
  { id: "soft", label: "Soft market", colour: "var(--colour-plum)", x: 80, y: 280, width: 1440, height: 160 },
  { id: "hard", label: "Hard market", colour: "var(--colour-amber)", x: 80, y: 470, width: 1440, height: 160 },
];
const ep08D3Pairs = { cutting: "soft", thin: "soft", rising: "hard", retreat: "hard" };
const ep08D3Hints = {
  cutting: "Insurers cutting to win share: that is the falling side of the wave.",
  thin: "Margins thin while prices fall faster than claims: the falling side.",
  rising: "Prices pushed up after losses: the rising side of the wave.",
  retreat: "Insurers turning risks away happens after losses, as prices climb.",
};
const ep08D3State = { group: null };

/** Episode 8, decision 3. */
export const ep08Decision3 = {
  id: "ep08-d3",
  title: "Which market is this?",
  kind: "decision",
  setup: (ctx) => { ep08D3State.group = ctx.el("g", {}); },
  beats: [
    {
      caption: "Four signs from the market reports. Sort each into the soft market or the hard market it belongs to.",
      run: (ctx) => ctx.ask({ type: "drag", root: ep08D3State.group, prompt: "Soft or hard?", items: ep08D3Items, targets: ep08D3Targets,
        pairs: ep08D3Pairs, answer: ep08D3Pairs, multi: true, hintFor: (id) => ep08D3Hints[id] }),
    },
    {
      caption: "Rivals cutting while margins thin: soft. Prices rising while insurers retreat: hard. A soft market is exactly when following a cut costs most.",
      run: (ctx) => ctx.wait(600),
      more: "In a soft market every insurer's margin is already thin, so a matched cut is more likely to push a segment below break-even, as it did for our young drivers. In a hard market there is more margin to spend, and a cut may buy profitable growth. The same rival move calls for a different answer at different points of the cycle.",
    },
  ],
};

const ep08Sources = [
  ["Site rank reports", "sample customers only"],
  ["Our own test quotes", "a handful of profiles"],
  ["Published indices", "late, and averaged"],
  ["Rivals' results", "a year old, whole book"],
];
const ep08S7State = { cards: [], law: null, close: [] };

/** Scene 7 picture: four source cards, a rule panel and three closing words. */
function ep08S7Setup(ctx) {
  ep08S7State.cards = ep08Sources.map(([name, limit], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 100 + i * 360;
    ctx.el("rect", { x, y: 130, width: 330, height: 170, rx: 16, class: "tb-panel" }, g);
    sceneText(ctx, g, name, x + 165, 195, { anchor: "middle", size: 28, tone: "plan" });
    sceneText(ctx, g, limit, x + 165, 250, { anchor: "middle", size: 24 }).style.fill = "var(--colour-amber)";
    return g;
  });
  ep08S7State.law = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 300, y: 350, width: 1000, height: 110, rx: 18, style: "fill: rgba(255,101,80,0.14); stroke: var(--colour-ember); stroke-width: 3" }, ep08S7State.law);
  sceneText(ctx, ep08S7State.law, "Never share or agree prices with a rival", 800, 418, { anchor: "middle", size: 34 }).style.fill = "var(--colour-ember)";
  ep08S7State.close = ["Know your position", "Know your margin", "Follow only if it pays"].map((text, i) => {
    const node = sceneText(ctx, ctx.root, text, 300 + i * 500, 560, { anchor: "middle", size: 34, tone: "profit" });
    node.style.opacity = "0";
    return node;
  });
}

/** Episode 8, scene 7. */
export const ep08Scene7 = {
  id: "ep08-s7",
  title: "Intelligence and its limits",
  kind: "film",
  setup: ep08S7Setup,
  beats: [
    {
      caption: "Market intelligence comes from site rank reports, our own test quotes, published indices and rivals' results. Each sees only part of the market.",
      run: async (ctx) => { for (const card of ep08S7State.cards) await sceneFadeIn(ctx, card, 300); },
      more: "Rank reports show where we stand for the customer profiles the site samples, not for every customer. Test quotes taken by hand cover a handful of profiles. Published premium indices arrive weeks late and average many kinds of customer. Rivals' published results describe a whole book, a year after the fact. Combine them, and say how sure each one is.",
    },
    {
      caption: "One firm limit: never share or agree prices with a rival, directly or through anyone else. Competition law forbids it; use public information only.",
      run: (ctx) => sceneFadeIn(ctx, ep08S7State.law, 500),
      more: "Watching prices that rivals show to customers is legitimate: they are public. Telling a rival what we plan to charge, or agreeing to follow each other, is collusion, and competition law treats it severely wherever the book trades. The same goes for passing price plans through a shared supplier, a trade body or a former colleague.",
    },
    {
      caption: "So: know your position, know your margin, and follow only when the volume truly pays. Most rival moves need watching, not matching.",
      run: async (ctx) => { for (const node of ep08S7State.close) await sceneFadeIn(ctx, node, 300); },
    },
  ],
};

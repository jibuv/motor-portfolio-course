/**
 * scenes_gate.js — Episode 9, scenes 1-2: the gate every quote passes (risks travel to it and
 * are accepted, loaded or turned away), what an underwriting rule is, and the underwriting
 * appetite the rules put into practice, with the checks that feed them at quote.
 */

import { sceneText, sceneFadeIn, scenePill } from "../shared/scene_draw.js";
import { ep09Gate, ep09Risk, ep09Card } from "./ep09_world.js";

const ep09GateX = 760;
const ep09Lane = 380;
const ep09S1State = { gate: null, waiting: [], card: null, outcomes: [], tray: null, book: null };
const ep09Tones = ["mature", "families", "young", "mature", "prestige", "families", "mature", "young", "families", "mature"];

/** Where the k-th accepted risk sits in the book on the right. */
function ep09BookSpot(k) {
  return [1150 + (k % 6) * 58, 310 + Math.floor(k / 6) * 64];
}

/** Scene 1 picture: lane, gate (open), ten risks waiting on the left, an empty book. */
function ep09S1Setup(ctx) {
  ctx.el("line", { x1: 60, y1: ep09Lane, x2: 1060, y2: ep09Lane, style: "stroke: rgba(251,241,220,0.25); stroke-width: 70; stroke-linecap: round" });
  sceneText(ctx, ctx.root, "quotes", 80, ep09Lane - 70, { size: 26, tone: "plan" });
  ep09S1State.book = ctx.el("g", {});
  ctx.el("rect", { x: 1080, y: 250, width: 420, height: 260, rx: 20, style: "fill: none; stroke: var(--colour-teal); stroke-width: 3; stroke-dasharray: 12 8" }, ep09S1State.book);
  sceneText(ctx, ep09S1State.book, "the book", 1290, 240, { anchor: "middle", size: 26, tone: "plan" });
  ep09S1State.tray = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 560, y: 540, width: 300, height: 90, rx: 16, style: "fill: none; stroke: var(--colour-ember); stroke-width: 3; stroke-dasharray: 10 8" }, ep09S1State.tray);
  sceneText(ctx, ep09S1State.tray, "declined", 710, 655, { anchor: "middle", size: 24 }).style.fill = "var(--colour-ember)";
  ep09S1State.gate = ep09Gate(ctx, ctx.root, { x: ep09GateX, top: 290, bottom: 470 });
  ep09S1State.waiting = ep09Tones.map((tone, i) => ep09Risk(ctx, ctx.root, { x: 110 + (i % 5) * 56, y: ep09Lane - 28 + Math.floor(i / 5) * 56, tone }));
  ep09S1State.card = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 430, y: 90, width: 660, height: 120, rx: 16, class: "tb-panel" }, ep09S1State.card);
  sceneText(ctx, ep09S1State.card, "Rule: two or more fault claims in three years", 760, 140, { anchor: "middle", size: 28 });
  sceneText(ctx, ep09S1State.card, "→ refer to an underwriter", 760, 184, { anchor: "middle", size: 26 }).style.fill = "var(--colour-amber)";
  ep09S1State.outcomes = [["accept", "mature", 1181], ["refer", "plan", 1286], ["load", "families", 1378], ["decline", "claims", 1484]].map(([text, tone, x]) => {
    const pill = scenePill(ctx, ctx.root, text, x, 140, { size: 22, tone });
    pill.style.opacity = "0";
    return pill;
  });
}

/** Send risk i through the open gate into the book slot k. */
async function ep09Pass(ctx, i, k) {
  const risk = ep09S1State.waiting[i];
  await risk.move(ctx, ep09GateX + 120, ep09Lane, 500);
  const [x, y] = ep09BookSpot(k);
  await risk.move(ctx, x, y, 400);
}

/** Episode 9, scene 1. */
export const ep09Scene1 = {
  id: "ep09-s1",
  title: "The gate",
  kind: "film",
  setup: ep09S1Setup,
  beats: [
    {
      caption: "August. Every quote passes a gate before it can become a policy. Most risks walk straight through into the book.",
      run: async (ctx) => { for (let i = 0; i < 6; i += 1) await ep09Pass(ctx, i, i); },
      more: "The gate is the moment of quoting. The customer's answers and any data checks are compared with the book's rules before a price is shown. Most customers meet every rule and get a normal price; a few are referred, charged more or turned away. Each of those outcomes changes the book's volume and the risks inside it.",
    },
    {
      caption: "An underwriting rule is a written test at quote, on the driver, the car or the history, with a set outcome: accept, refer, load or decline.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09S1State.card, 500);
        for (const pill of ep09S1State.outcomes) await sceneFadeIn(ctx, pill, 250);
      },
      more: "A referral sends the quote to an underwriter, who decides by judgement (referral and decline were named in episode 4). A decline refuses to quote. Load and decline are the two outcomes this episode adds: a rule can also change the cover offered or the excess. Every rule should say why it exists and what it is expected to do.",
    },
    {
      caption: "A loading is an extra charge for a risk feature the price does not fully reflect. A decline closes the gate altogether.",
      run: async (ctx) => {
        const loaded = ep09S1State.waiting[6];
        await loaded.move(ctx, ep09GateX - 110, ep09Lane, 500);
        await sceneFadeIn(ctx, loaded.ring, 300);
        await ep09Pass(ctx, 6, 6);
        await ep09S1State.gate.set(ctx, "closed");
        await sceneFadeIn(ctx, ep09S1State.tray, 300);
        const declined = ep09S1State.waiting[7];
        await declined.move(ctx, ep09GateX - 70, ep09Lane, 500);
        await declined.move(ctx, 710, 585, 500);
      },
      more: "A loading keeps the customer and asks a higher price for a feature such as a powerful car or a recent claim, usually as a percentage on top of the rated price. A decline gives up the premium and the claims together. Which to use depends on whether a fair, sellable price exists for the risk at all.",
    },
  ],
};

const ep09Columns = [
  ["Want", "teal", ["Experienced drivers", "Family cars", "Clean claims history"]],
  ["On terms", "amber", ["Newly qualified drivers", "High-value cars", "One recent claim"]],
  ["Not for us", "ember", ["Racing or track use", "No valid licence", "Cars bought to resell"]],
];
const ep09S2State = { heads: [], chips: [], checks: [] };

/** Scene 2 picture: the appetite statement as three columns, and three data checks. */
function ep09S2Setup(ctx) {
  sceneText(ctx, ctx.root, "Underwriting appetite (written statement)", 800, 90, { anchor: "middle", size: 30, tone: "plan" });
  ep09S2State.heads = ep09Columns.map(([name, colour], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 110 + i * 470;
    ctx.el("rect", { x, y: 120, width: 440, height: 330, rx: 18, style: `fill: none; stroke: var(--colour-${colour}); stroke-width: 3` }, g);
    sceneText(ctx, g, name, x + 220, 166, { anchor: "middle", size: 32 }).style.fill = `var(--colour-${colour})`;
    return g;
  });
  ep09S2State.chips = ep09Columns.flatMap(([, colour, items], i) => items.map((text, k) => {
    const pill = scenePill(ctx, ctx.root, text, 330 + i * 470, 240 + k * 74, { size: 24, tone: "plan" });
    pill.style.opacity = "0";
    return pill;
  }));
  ep09S2State.checks = [["Claims history", "shared claims records"], ["Licence", "status and penalty points"], ["Vehicle", "value, model, modifications"]].map(([title, line], i) =>
    ep09Card(ctx, ctx.root, { x: 110 + i * 470, y: 480, w: 440, h: 150, title, lines: [line, "where the data exists"], size: 22 }));
}

/** Episode 9, scene 2. */
export const ep09Scene2 = {
  id: "ep09-s2",
  title: "Appetite on paper",
  kind: "film",
  setup: ep09S2Setup,
  beats: [
    {
      caption: "Underwriting appetite is the book's written statement of which risks it wants, which it takes only on terms, and which it will not take.",
      run: async (ctx) => { for (const head of ep09S2State.heads) await sceneFadeIn(ctx, head, 350); },
      more: "Episode 1 met appetite as the customers and risk the book wants. Underwriting appetite writes it down in enough detail to act on: named groups, the terms for each, and who may agree exceptions. It is agreed with senior management and reviewed at least once a year, so that rules, prices and the people quoting all aim at the same book.",
    },
    {
      caption: "On terms means accepted with conditions: a loading, a higher excess, or a cover restriction. Not for us means declined, however high the price.",
      run: async (ctx) => { for (const chip of ep09S2State.chips) await sceneFadeIn(ctx, chip, 160); },
    },
    {
      caption: "Rules turn the statement into tests at quote, fed by checks on claims history, licence and vehicle wherever that data is available.",
      run: async (ctx) => { for (const card of ep09S2State.checks) await sceneFadeIn(ctx, card, 300); },
      more: "A rule is only as good as the information it tests. Answers typed by the customer can be wrong by mistake or on purpose, so many insurers check them against outside records at the moment of quoting: past claims, the driving licence, the vehicle's details. Where a check is not available, the rule relies on the customer's word, and leaks more.",
    },
  ],
};

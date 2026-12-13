/**
 * scenes_covers.js — Episode 7, scenes 1-2: the Tiny Book's claims as one bar (total, count,
 * average claim) that splits into five covers by share; then each cover in turn with its own
 * claim count, average claim, claims per 100 policies and what drives it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, scenePill } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { ep07F, ep07Covers, ep07SetTones, ep07Stack } from "./ep07_world.js";

const ep07Book = bibleFigures.tiny_book.book;
const ep07Total = bibleFigures.tiny_more.covers.total;
const ep07S1State = { stack: null, tiles: [], label: null };
const ep07BarAt = { x: 150, y: 140, w: 1300, h: 100 };

/** Scene 1 picture: the whole bar (hidden), its label, three empty tiles. */
function ep07S1Setup(ctx) {
  ep07SetTones(ctx);
  sceneText(ctx, ctx.root, "one year of claims · simulated for the Tiny Book", 150, 100, { size: 24, cls: "scene-note" });
  ep07S1State.stack = ep07Stack(ctx, ctx.root, ep07BarAt);
  ep07S1State.stack.whole.style.opacity = "0";
  ep07S1State.label = sceneText(ctx, ctx.root, `${tbMoney(ep07Total)} of claims`, 150 + 650, 140 + 62, { anchor: "middle", size: 38 });
  ep07S1State.label.style.fill = "#14232B";
  ep07S1State.label.style.opacity = "0";
  ep07S1State.tiles = [["Claims paid", "claims", 0, tbMoney], ["Number of claims", "premium", 0, tbMoney], ["Average claim", "plan", 0, tbMoney]].map(([label, tone], i) =>
    tbTile(ctx, ctx.root, { x: 150 + i * 450, y: 450, w: 400, h: 150, label, value: "0", tone, size: 54 }));
  ep07S1State.tiles.forEach((t) => { t.group.style.opacity = "0"; });
}

/** Episode 7, scene 1. */
export const ep07Scene1 = {
  id: "ep07-s1",
  title: "The bar of claims",
  kind: "film",
  setup: ep07S1Setup,
  beats: [
    {
      caption: `The Claims Floor. The Tiny Book paid ${tbMoney(ep07Total)} in claims this year, on ${tbMoney(ep07F.claim_count)} claims: an average claim, the severity, of ${tbMoney(ep07F.severity)}.`,
      run: async (ctx) => {
        const s = ep07S1State;
        s.stack.whole.style.opacity = "1";
        await ctx.animate(s.stack.whole, [{ width: "0px" }, { width: `${ep07BarAt.w}px` }], { duration: 900, easing: "ease-out" });
        await sceneFadeIn(ctx, s.label, 400);
        for (const t of s.tiles) t.group.style.opacity = "1";
        await Promise.all([ctx.countTo(s.tiles[0].value, 0, ep07Total, 1000, tbMoney), ctx.countTo(s.tiles[1].value, 0, ep07F.claim_count, 1000, tbMoney),
          ctx.countTo(s.tiles[2].value, 0, ep07F.severity, 1000, tbMoney)]);
      },
      more: `Severity is the average claim: total claims ÷ number of claims = ${tbMoney(ep07Total)} ÷ ${tbMoney(ep07F.claim_count)} = ${tbMoney(ep07F.severity)}. Frequency is claims per policy: ${tbMoney(ep07F.claim_count)} claims on ${tbMoney(ep07Book.pif)} policies = ${tbNum(ep07Book.frequency, 4)} (Episode 1). Everything on the Claims Floor is a change in one of these two, or in the mix of what the claims are for.`,
    },
    {
      caption: "A cover is one kind of loss the policy pays for. The bar splits into five covers: accidental damage, third-party property damage, third-party bodily injury, theft and windscreen.",
      run: async (ctx) => { await sceneFadeOut(ctx, ep07S1State.label, 300); await ep07S1State.stack.split(1400); },
      more: `Each slice's width is its share of the claims paid: ${ep07Covers.map((c) => `${c.short.toLowerCase()} ${c.share_pct}%`).join(", ")}. The five shares add to 100%. The shares are those of the Tiny Book in this course; a real book's shares differ by market and by product.`,
    },
    {
      caption: "Each cover has its own claim count and average claim, so its own trend. The book's trend is only their weighted sum: look at the covers.",
      run: async (ctx) => {
        ep07S1State.stack.amounts();
        for (const [i, slice] of ep07S1State.stack.slices.entries()) {
          await ctx.animate(slice, [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 260 + i * 0 });
          slice.style.opacity = "1";
        }
      },
    },
  ],
};

const ep07DriverWords = [
  ["repair labour", "parts", "paint"],
  ["other cars' repairs", "hire cars", "property"],
  ["injury awards", "legal costs", "slow settlement"],
  ["car values", "security", "area"],
  ["glass", "ADAS cameras", "seasons"],
];
const ep07S2State = { stack: null, content: null };

/** Show one cover: name, three tiles, the arithmetic and its drivers. */
function ep07S2Show(ctx, i) {
  const c = ep07Covers[i];
  const s = ep07S2State;
  s.stack.focus(i);
  s.content.replaceChildren();
  sceneText(ctx, s.content, c.name, 150, 330, { size: 40, tone: c.tone });
  [["Claims paid", tbMoney(c.claims)], ["Number of claims", tbMoney(c.count)], ["Average claim", tbMoney(c.severity)]].forEach(([label, value], k) =>
    tbTile(ctx, s.content, { x: 150 + k * 450, y: 360, w: 400, h: 140, label, value, tone: c.tone, size: 52 }));
  sceneText(ctx, s.content, `${tbMoney(c.claims)} ÷ ${tbMoney(c.count)} claims = ${tbMoney(c.severity)} each · ${tbNum(c.frequency_per_100, 2)} claims per 100 policies`, 150, 560, { size: 30 });
  ep07DriverWords[i].forEach((word, k) => scenePill(ctx, s.content, word, 330 + k * 470, 628, { size: 26, tone: c.tone }));
}

/** Scene 2 picture: the split bar with names, and the first cover. */
function ep07S2Setup(ctx) {
  ep07SetTones(ctx);
  ep07S2State.stack = ep07Stack(ctx, ctx.root, { x: 150, y: 110, w: 1300, h: 64, size: 22 });
  ep07S2State.stack.showSplit();
  ep07S2State.content = ctx.el("g", {});
}

const ep07S2Beat = (i, caption, more) => ({ caption, run: async (ctx) => { ep07S2Show(ctx, i); await sceneFadeIn(ctx, ep07S2State.content, 450); }, ...(more ? { more } : {}) });
const ep07C = ep07Covers;

/** Episode 7, scene 2. */
export const ep07Scene2 = {
  id: "ep07-s2",
  title: "Five covers, five stories",
  kind: "film",
  setup: ep07S2Setup,
  beats: [
    ep07S2Beat(0, `Accidental damage pays to repair the policyholder's own car after a crash, whoever caused it: ${ep07C[0].count} claims averaging ${tbMoney(ep07C[0].severity)}. Repair labour, parts and paint drive it.`,
      `${ep07C[0].short} is the biggest cover: ${ep07C[0].share_pct}% of claims paid. Its average claim is the repair bill, so it moves with what garages charge for labour, parts and paint. ${tbMoney(ep07C[0].claims)} ÷ ${ep07C[0].count} = ${tbMoney(ep07C[0].severity)}. With ${tbNum(ep07C[0].frequency_per_100, 2)} claims per 100 policies it is also the most frequent.`),
    ep07S2Beat(1, `Third-party property damage pays for other people's cars and property that the policyholder damaged: ${ep07C[1].count} claims averaging ${tbMoney(ep07C[1].severity)}. Repair costs and hire cars drive it.`),
    ep07S2Beat(2, `Third-party bodily injury pays for injuries to other people: only ${ep07C[2].count} claims, but ${tbMoney(ep07C[2].severity)} each. Few and large, slow to settle, hard to predict.`,
      `Bodily injury is ${ep07C[2].share_pct}% of claims paid from only ${ep07C[2].count} of ${tbMoney(ep07F.claim_count)} claims. With so few claims, one more or one fewer large one moves the cover a lot, and a claim can take years to settle. Awards are set by courts or rules that differ by market and change with reform, so the trend here is the hardest to judge.`),
    ep07S2Beat(3, `Theft pays when the car is stolen: ${ep07C[3].count} claims averaging ${tbMoney(ep07C[3].severity)}. Car values drive it, and so do the area and the car's security.`),
    ep07S2Beat(4, `Windscreen pays to replace glass: ${ep07C[4].count} claims averaging ${tbMoney(ep07C[4].severity)}. Cheap, but ADAS, the cameras and sensors behind modern glass, must be recalibrated after replacement.`,
      `ADAS stands for advanced driver-assistance systems: lane and braking assist and similar features, run by cameras and sensors. Replacing the glass in front of a camera means the camera must be set up again, with special equipment, so a windscreen claim can cost more than the glass. The same applies to some bumper and mirror repairs on accidental damage.`),
  ],
};

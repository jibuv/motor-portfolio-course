/**
 * scenes_board.js — Episode 16, scene 4: the repair-ticket board. Ten classic failures as cards,
 * each a symptom, then the earlier episode that planted its cause. The causes stay hidden: the
 * learner diagnoses them in the decisions that follow.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep16Backdrop, ep16Chip } from "./ep16_world.js";

/** Number, title, two symptom lines and the episodes that planted the cause. */
const ep16Tickets = [
  ["Chasing volume", "Premium up,", "margin thin", "Ep 1, 6"],
  ["Rate behind claims", "Loss ratio creeps up", "despite rate", "Ep 5"],
  ["Mix drift", "Average premium up,", "no price change", "Ep 2, 6"],
  ["Acting on noise", "One bad month,", "a rush to react", "Ep 3"],
  ["Prior-year", "A better year,", "but why?", "Ep 2"],
  ["Matching a rival", "Sales up,", "margin gone", "Ep 8"],
  ["Out-of-date rules", "Nobody has", "reviewed them", "Ep 9"],
  ["Partner terms", "Sales up,", "customers leave", "Ep 10, 13"],
  ["Aggressive renewals", "Complaints", "tripling", "Ep 15"],
  ["Plans on hope", "Result well", "below plan", "Ep 12"],
];
const ep16BoardState = { cards: [], chips: [] };

/** Ten cards in two rows, with the plant chips hidden. */
function ep16BoardSetup(ctx) {
  ep16Backdrop(ctx);
  sceneText(ctx, ctx.root, "Repair tickets", 800, 70, { anchor: "middle", size: 40, tone: "ticket" });
  ep16BoardState.chips = [];
  ep16BoardState.cards = ep16Tickets.map(([title, a, b, plant], i) => {
    const x = 35 + (i % 5) * 310;
    const y = 100 + Math.floor(i / 5) * 250;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y, width: 290, height: 230, rx: 18, class: "tb-panel" }, g);
    ctx.el("circle", { cx: x + 38, cy: y + 38, r: 24, style: "fill: var(--colour-amber)" }, g);
    sceneText(ctx, g, String(i + 1), x + 38, y + 48, { anchor: "middle", size: 28 }).style.fill = "#2A1D00";
    sceneText(ctx, g, title, x + 145, y + 100, { anchor: "middle", size: 25 });
    sceneText(ctx, g, a, x + 145, y + 134, { anchor: "middle", size: 21, tone: "fault" });
    sceneText(ctx, g, b, x + 145, y + 160, { anchor: "middle", size: 21, tone: "fault" });
    const chip = ep16Chip(ctx, ctx.root, `planted in ${plant}`, { x: x + 25, y: y + 184, w: 240, h: 40, tone: "change", size: 20 });
    chip.style.opacity = "0";
    ep16BoardState.chips.push(chip);
    return g;
  });
}

/** Episode 16, scene 4. */
export const ep16Scene4 = {
  id: "ep16-s4",
  title: "The repair tickets",
  kind: "film",
  setup: ep16BoardSetup,
  beats: [
    {
      caption: "Ten classic failures, each filed as a repair ticket with its symptom. You diagnose the cause; then the measured explanation plays out.",
      run: async (ctx) => { for (const g of ep16BoardState.cards) await sceneFadeIn(ctx, g, 220); },
    },
    {
      caption: "Every ticket pays off something planted earlier in the course. The evidence for each is already on your desk.",
      run: async (ctx) => { for (const c of ep16BoardState.chips) await sceneFadeIn(ctx, c, 200); },
      more: "The chips name the episode where the idea was first shown: segments and mix in 1, 2 and 6; rate adequacy in 5; noise in 3; rivals in 8; rules in 9; partners and customer value in 10 and 13; plans in 12; conduct in 15. The ticket scenes reuse those same figures, so a cause you diagnose here can be checked against what you saw before.",
    },
  ],
};

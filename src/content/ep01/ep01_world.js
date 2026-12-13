/**
 * ep01_world.js — pictures Episode 1 (The Desk) shares across its scenes: the trading-floor
 * backdrop and a segment legend. Colours: course-wide tones for segments (tiny_book.css);
 * the world's amber marks "you", the portfolio manager.
 */

import { sceneText } from "../shared/scene_draw.js";
import { tbMoney, tbSegments } from "../shared/tiny_book_draw.js";

/**
 * A faint trading-floor backdrop: a horizon line and a few distant screens.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep01Backdrop(ctx) {
  const group = ctx.el("g", { class: "ep01-backdrop", style: "opacity: 0.35" });
  ctx.el("rect", { x: 0, y: 640, width: 1600, height: 3, style: "fill: var(--colour-paper); opacity: 0.4" }, group);
  for (let i = 0; i < 9; i += 1) {
    ctx.el("rect", { x: 60 + i * 175, y: 24 + (i % 3) * 12, width: 120, height: 60, rx: 6,
      style: "fill: none; stroke: var(--colour-teal); stroke-width: 2; opacity: 0.5" }, group);
  }
  return group;
}

/**
 * A legend of the four segments: a swatch, the name and (optionally) the policy count.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Left edge.
 * @param {number} y First row's baseline.
 * @param {boolean} withCounts Show "1,000 policies" beside each name.
 * @returns {Element[]} One group per segment, in course order.
 */
export function ep01Legend(ctx, parent, x, y, withCounts) {
  return tbSegments().map((seg, i) => {
    const g = ctx.el("g", { style: "opacity: 0" }, parent);
    ctx.el("circle", { cx: x, cy: y + i * 64 - 9, r: 14, style: `fill: var(--tone-${seg.tone})` }, g);
    sceneText(ctx, g, seg.name, x + 30, y + i * 64, { size: 30 });
    if (withCounts) sceneText(ctx, g, `${tbMoney(seg.pif)} policies`, x + 300, y + i * 64, { size: 30, tone: seg.tone });
    return g;
  });
}

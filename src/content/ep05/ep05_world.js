/**
 * ep05_world.js — pictures Episode 5 (The Price Board) shares across its scenes: the departure
 * board of prices, a flip for its figures, and vertical value bars. Colours: course-wide tones
 * (premium blue, claims red, expense, profit lime); the world's amber is the board's lettering
 * and marks the rate; the young-driver tone marks the mix step.
 */

import { sceneText } from "../shared/scene_draw.js";

/**
 * A departure-board panel: dark slab, amber lettering, one row per entry.
 *
 * @param {Object} ctx The scene context.
 * @param {{x: number, y: number, w: number, rows: Array<[string, string]>, size?: number, gap?: number}} o
 * @returns {{group: Element, values: Element[], labels: Element[]}} The board.
 */
export function ep05Board(ctx, o) {
  const size = o.size || 34;
  const gap = o.gap || 64;
  const group = ctx.el("g", { class: "ep05-board" });
  ctx.el("rect", { x: o.x, y: o.y, width: o.w, height: o.rows.length * gap + 36, rx: 14,
    style: "fill: #1A0610; stroke: var(--colour-amber); stroke-width: 2; opacity: 0.95" }, group);
  const labels = [];
  const values = o.rows.map(([label, value], i) => {
    const y = o.y + 18 + gap * i + gap / 2 + size * 0.35;
    labels.push(sceneText(ctx, group, label, o.x + 30, y, { size, tone: "plan" }));
    const node = sceneText(ctx, group, value, o.x + o.w - 30, y, { anchor: "end", size });
    node.style.fill = "var(--colour-amber)";
    return node;
  });
  return { group, values, labels };
}

/**
 * Flip a board figure to new text: it folds away and comes back.
 *
 * @returns {Promise<void>}
 */
export async function ep05Flip(ctx, node, text) {
  await ctx.animate(node, [{ opacity: 1 }, { opacity: 0 }], { duration: 140 });
  node.textContent = text;
  await ctx.animate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
  node.style.opacity = "1";
}

/**
 * A vertical bar on a baseline that can be set to a height at once or grown to it.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, w: number, tone: string, label?: string}} o
 * @returns {{rect: Element, value: Element, set: function(number, string): void, grow: function(number, string, number=): Promise<void>}}
 */
export function ep05Bar(ctx, parent, o) {
  const rect = ctx.el("rect", { x: o.x, y: o.base, width: o.w, height: 0, rx: 8, style: `fill: var(--tone-${o.tone})` }, parent);
  const value = sceneText(ctx, parent, "", o.x + o.w / 2, o.base - 14, { anchor: "middle", size: 28 });
  if (o.label) sceneText(ctx, parent, o.label, o.x + o.w / 2, o.base + 34, { anchor: "middle", size: 22 });
  const set = (height, text) => {
    rect.setAttribute("height", Math.max(0, height));
    rect.setAttribute("y", o.base - height);
    value.setAttribute("y", o.base - height - 14);
    value.textContent = text;
  };
  const grow = async (height, text, ms = 700) => {
    await ctx.animate(rect, [{ height: "0px", y: `${o.base}px` }, { height: `${height}px`, y: `${o.base - height}px` }],
      { duration: ms, easing: "ease-out" });
    set(height, text);
  };
  return { rect, value, set, grow };
}

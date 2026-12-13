/**
 * lab_draw.js — small helpers shared by The Lab's exercises: a decision that loops until the
 * right option, a row of KPI tiles, and school rounding for question generators.
 */

import { tbTile } from "../shared/tiny_book_draw.js";

/**
 * Ask a choice until the learner picks the answer; a wrong pick shows its hint and asks again.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} group Where the options are drawn (cleared each round).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object<string, string>}} spec
 * @returns {Promise<void>}
 */
export async function labAsk(ctx, group, spec) {
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) { group.replaceChildren(); return; }
    ctx.hint(spec.hints[chosen] || "Look again at the figures on screen.", 4500);
    await ctx.wait(4500);
  }
}

/**
 * Three stacked choice boxes, full width, from short labels.
 *
 * @param {Array<[string, string]>} rows [id, label] pairs.
 * @param {number} [top] y of the first box.
 * @returns {Object[]} Choice options.
 */
export function labOptions(rows, top = 300) {
  return rows.map(([id, label], i) => ({ id, label, x: 200, y: top + i * 110, width: 1200, height: 84 }));
}

/**
 * A row of tiles, hidden, returned in order for revealing.
 *
 * @param {Object} ctx The scene context.
 * @param {Array<{label: string, value: string, tone?: string}>} tiles The tiles.
 * @param {number} y Top of the row.
 * @returns {Element[]} The tile groups.
 */
export function labTiles(ctx, tiles, y) {
  const w = 340;
  const gap = (1600 - tiles.length * w) / (tiles.length + 1);
  return tiles.map((tile, i) => {
    const t = tbTile(ctx, ctx.root, { x: gap + i * (w + gap), y, w, h: 150, size: 44, ...tile });
    t.group.style.opacity = "0";
    return t.group;
  });
}

/** School rounding to `places` decimals. */
export function labR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}

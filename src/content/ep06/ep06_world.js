/**
 * ep06_world.js — pictures Episode 6 (The Mixing Room) shares across its scenes: the blend, a
 * row of segment blocks whose widths are shares of premium and whose heights are loss ratios,
 * with the book's loss ratio as a line at their weighted average height. Blocks reshuffle
 * (widths move) while each block stands still (its height never changes). Colours: the
 * course-wide segment tones; plan cream for the book line; the world's amber for highlights.
 */

import { sceneText } from "../shared/scene_draw.js";
import { tbPct, tbSegments } from "../shared/tiny_book_draw.js";

/**
 * Draw the blend and return handles to move it.
 *
 * @param {Object} ctx The scene context.
 * @param {{x: number, base: number, w: number, scale: number, lrs: number[], shares: number[], book: number}} o
 *   Left edge, baseline, total width, pixels per loss-ratio point, each segment's loss ratio,
 *   starting shares of premium (%) and the book's loss ratio.
 * @returns {{blocks: Object[], line: Element, label: Element, gauge: Element, layout: function(number[]): void,
 *   shift: function(number[], number[], number=): Promise<void>, setBook: function(number): void}}
 */
export function ep06Blend(ctx, o) {
  const group = ctx.el("g", { class: "ep06-blend" });
  ctx.el("line", { class: "tb-axis", x1: o.x - 10, y1: o.base, x2: o.x + o.w + 10, y2: o.base }, group);
  const blocks = tbSegments().map((seg, i) => {
    const h = o.lrs[i] * o.scale;
    const rect = ctx.el("rect", { x: o.x, y: o.base - h, width: 10, height: h, style: `fill: var(--tone-${seg.tone}); stroke: var(--colour-deep-water); stroke-width: 3` }, group);
    const lr = sceneText(ctx, group, tbPct(o.lrs[i]), o.x, o.base - h * 0.45, { anchor: "middle", size: 26 });
    const share = sceneText(ctx, group, "", o.x, o.base - 20, { anchor: "middle", size: 20 });
    lr.style.fill = "#14232B";
    share.style.fill = "#14232B";
    const name = sceneText(ctx, group, seg.name.split(" ")[0], o.x, o.base + 30, { anchor: "middle", size: 20 });
    return { seg, rect, lr, share, name, h };
  });
  sceneText(ctx, group, "height: loss ratio · width: share of premium", o.x, o.base - 70 * o.scale - 24, { size: 20, cls: "scene-note" });
  const line = ctx.el("line", { x1: o.x, x2: o.x + o.w, y1: 0, y2: 0, style: "stroke: var(--tone-plan); stroke-width: 4; stroke-dasharray: 16 10" }, group);
  // A zoomed gauge for the book's loss ratio beside the blocks: a few tenths show plainly.
  const g = { x: o.x + o.w + 70, top: o.base - 420, bottom: o.base, min: 59.5, max: 62 };
  const gy = (v) => g.bottom - ((v - g.min) / (g.max - g.min)) * (g.bottom - g.top);
  const gauge = ctx.el("g", {}, group);
  ctx.el("line", { x1: g.x, y1: g.top, x2: g.x, y2: g.bottom, style: "stroke: var(--tone-plan); stroke-width: 4; opacity: 0.5" }, gauge);
  for (let v = g.min; v <= g.max + 1e-9; v += 0.5) {
    ctx.el("line", { x1: g.x - 8, y1: gy(v), x2: g.x + 8, y2: gy(v), style: "stroke: var(--tone-plan); stroke-width: 2; opacity: 0.5" }, gauge);
    sceneText(ctx, gauge, tbPct(v), g.x - 14, gy(v) + 6, { anchor: "end", size: 16, cls: "scene-note" });
  }
  sceneText(ctx, gauge, "book, zoomed", g.x, g.top - 20, { anchor: "middle", size: 18, cls: "scene-note" });
  const dot = ctx.el("circle", { cx: g.x, cy: g.bottom, r: 13, style: "fill: var(--tone-plan)" }, gauge);
  const label = sceneText(ctx, gauge, "", g.x + 24, 0, { size: 28, tone: "plan" });
  const carrier = sceneText(ctx, group, "", -100, -100, { size: 1 });

  const layout = (shares) => {
    let left = o.x;
    blocks.forEach((b, i) => {
      const width = (shares[i] / 100) * o.w;
      b.rect.setAttribute("x", left);
      b.rect.setAttribute("width", Math.max(1, width));
      for (const t of [b.lr, b.share, b.name]) t.setAttribute("x", left + width / 2);
      b.share.textContent = width > 60 ? tbPct(shares[i]) : "";
      left += width;
    });
  };
  const setBook = (lr) => {
    const y = o.base - lr * o.scale;
    line.setAttribute("y1", y);
    line.setAttribute("y2", y);
    dot.setAttribute("cy", gy(lr));
    label.setAttribute("y", gy(lr) + 9);
    label.textContent = `book ${tbPct(lr)}`;
  };
  const shift = (from, to, ms = 1400) => ctx.countTo(carrier, 0, 1, ms, (t) => {
    layout(from.map((v, i) => v + (to[i] - v) * t));
    return "";
  }).then(() => layout(to));
  layout(o.shares);
  setBook(o.book);
  return { group, blocks, line, label, gauge, layout, shift, setBook };
}

/**
 * A small two-column table of segment rows (name, then one or two figures).
 *
 * @param {Object} ctx The scene context.
 * @param {{x: number, y: number, header: string[], rows: Array<[string, string, string?]>, tones?: string[], gap?: number, cols?: number[]}} o
 * @returns {Element} Its group.
 */
export function ep06Table(ctx, o) {
  const group = ctx.el("g", {});
  const gap = o.gap || 56;
  const cols = o.cols || [0, 300, 470];
  o.header.forEach((h, i) => sceneText(ctx, group, h, o.x + cols[i], o.y, { anchor: i ? "end" : "start", size: 20, cls: "scene-note" }));
  o.rows.forEach((row, r) => row.forEach((cell, i) => {
    const node = sceneText(ctx, group, cell, o.x + cols[i], o.y + 46 + r * gap, { anchor: i ? "end" : "start", size: 28, tone: i ? undefined : (o.tones || [])[r] });
    if (i && o.tones && o.tones[r] === "plan") node.style.fill = "var(--tone-plan)";
  }));
  return group;
}

/**
 * A vertical bar on a baseline, grown to a height with its value above.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, w: number, tone: string, label?: string}} o
 * @returns {{rect: Element, value: Element, grow: function(number, string, number=): Promise<void>}}
 */
export function ep06Bar(ctx, parent, o) {
  const rect = ctx.el("rect", { x: o.x, y: o.base, width: o.w, height: 0, rx: 8, style: `fill: var(--tone-${o.tone})` }, parent);
  const value = sceneText(ctx, parent, "", o.x + o.w / 2, o.base - 14, { anchor: "middle", size: 28 });
  if (o.label) sceneText(ctx, parent, o.label, o.x + o.w / 2, o.base + 34, { anchor: "middle", size: 22 });
  const grow = async (height, text, ms = 700) => {
    await ctx.animate(rect, [{ height: "0px", y: `${o.base}px` }, { height: `${height}px`, y: `${o.base - height}px` }], { duration: ms, easing: "ease-out" });
    rect.setAttribute("height", height);
    rect.setAttribute("y", o.base - height);
    value.setAttribute("y", o.base - height - 14);
    value.textContent = text;
  };
  return { rect, value, grow };
}

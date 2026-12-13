/**
 * ep10_world.js — pictures Episode 10 (The Partners' Room) shares across its scenes: the room's
 * backdrop of pipes, a rounded tag, a pipe with a cost tap, a line of arithmetic that builds
 * term by term, a stack of 100 of premium that can be moved, and a fade helper for lists.
 * Colours: amber is what distribution costs (commission, acquisition cost, the cost taps); the
 * course's claims, expense and profit tones keep their meanings; teal draws pipes and the book.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";

/**
 * A faint backdrop: three pipes running overhead.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep10Backdrop(ctx) {
  const group = ctx.el("g", { class: "ep10-backdrop", style: "opacity: 0.22" });
  for (let i = 0; i < 3; i += 1) {
    ctx.el("rect", { x: 0, y: 24 + i * 26, width: 1600, height: 10, rx: 5, style: "fill: var(--colour-teal)" }, group);
  }
  return group;
}

/**
 * A rounded tag centred at (x, y).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {number} x Centre x.
 * @param {number} y Centre y.
 * @param {{size?: number, tone?: string}} [o] Options.
 * @returns {Element} Its group.
 */
export function ep10Tag(ctx, parent, text, x, y, o = {}) {
  const size = o.size || 26;
  const w = text.length * size * 0.56 + size * 1.6;
  const h = size * 1.7;
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, style: `fill: rgba(255,255,255,0.06); stroke: var(--tone-${o.tone || "plan"}); stroke-width: 3` }, g);
  sceneText(ctx, g, text, x, y + size * 0.36, { anchor: "middle", size, tone: o.tone || "plan" });
  return g;
}

/**
 * A horizontal pipe with a tap under it. Its parts: `pipe` (the pipe), `tap` (stem, head and
 * label) and `drip(n)`, which lets n amber drops fall from the tap.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x1: number, x2: number, y: number, tapX: number, tapText: string}} o Geometry and tap label.
 * @returns {{pipe: Element, tap: Element, drip: function(number): Promise<void>}}
 */
export function ep10Pipe(ctx, parent, o) {
  const pipe = ctx.el("g", { style: "opacity: 0" }, parent);
  ctx.el("rect", { x: o.x1, y: o.y - 22, width: o.x2 - o.x1, height: 44, rx: 10, style: "fill: rgba(64,201,210,0.28); stroke: var(--colour-teal); stroke-width: 3" }, pipe);
  ctx.el("path", { d: `M ${o.x2 - 60} ${o.y - 14} L ${o.x2 - 24} ${o.y} L ${o.x2 - 60} ${o.y + 14} Z`, style: "fill: var(--colour-teal)" }, pipe);
  const tap = ctx.el("g", { style: "opacity: 0" }, parent);
  ctx.el("rect", { x: o.tapX - 6, y: o.y + 22, width: 12, height: 34, style: "fill: var(--colour-amber)" }, tap);
  ctx.el("rect", { x: o.tapX - 22, y: o.y + 52, width: 44, height: 16, rx: 6, style: "fill: var(--colour-amber)" }, tap);
  sceneText(ctx, tap, o.tapText, o.tapX + 40, o.y + 62, { size: 28, tone: "sun" });
  const drip = async (n) => {
    for (let i = 0; i < n; i += 1) {
      const drop = ctx.el("circle", { cx: o.tapX, cy: o.y + 82, r: 8, style: "fill: var(--colour-amber); opacity: 0" }, tap);
      await ctx.animate(drop, [{ opacity: 1, transform: "translateY(0px)" }, { opacity: 0, transform: "translateY(46px)" }], { duration: 450, easing: "ease-in" });
      drop.remove();
    }
  };
  return { pipe, tap, drip };
}

/**
 * A line of arithmetic whose pieces build in turn; "×", "÷", "+", "−" and "=" are operators and
 * the last piece takes the tone. A label (optional) sits to the left of the line.
 *
 * @param {Object} ctx The scene context.
 * @param {string} key Part-id prefix.
 * @param {string[]} pieces Left to right.
 * @param {{x: number, y: number, size?: number, tone?: string, label?: string}} at Where.
 * @returns {{drawing: Object, build: function(Object): Promise<void>}}
 */
export function ep10Sum(ctx, key, pieces, at) {
  const ops = ["×", "÷", "+", "−", "="];
  const ids = pieces.map((_, i) => `${key}${i}`);
  const items = pieces.map((p, i) => {
    const tone = i === pieces.length - 1 ? at.tone || "profit" : undefined;
    if (ops.includes(p)) return fOp(p, { id: ids[i] });
    return /^[−\d.,%() ]+$/.test(p) ? fNum(p, { id: ids[i], tone }) : fText(p, { id: ids[i], tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 34 });
  formulaHide(drawing, ids);
  let label = null;
  if (at.label) {
    label = sceneText(ctx, drawing.group, at.label, -24, -4, { anchor: "end", size: 22, cls: "scene-note" });
    label.style.opacity = "0";
  }
  return {
    drawing,
    build: async (c) => {
      if (label) { await c.animate(label, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); label.style.opacity = "1"; }
      await formulaBuild(c, drawing, ids, { each: 200 });
    },
  };
}

/**
 * Fade a list of nodes in, one after another.
 *
 * @param {Object} ctx The scene context.
 * @param {Element[]} nodes The nodes.
 * @param {number} [ms] Each fade.
 * @returns {Promise<void>}
 */
export async function ep10FadeAll(ctx, nodes, ms = 300) {
  for (const n of nodes) await sceneFadeIn(ctx, n, ms);
}

/**
 * A bar of 100 of premium cut into claims, commission, other costs and what is left (or, when
 * the three costs pass 100, a shortfall drawn past the end). `set()` moves it to new values.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, unit: number, h?: number}} o Left edge, top, pixels per point.
 * @returns {{group: Element, set: function(Object): void, hide: function(): void}}
 */
export function ep10Stack100(ctx, parent, o) {
  const h = o.h || 80;
  const group = ctx.el("g", {}, parent);
  const defs = [["claims", "claims"], ["commission", "amber"], ["other", "expense"], ["left", "profit"]];
  const parts = defs.map(([key, tone]) => {
    const g = ctx.el("g", {}, group);
    const rect = ctx.el("rect", { x: o.x, y: o.y, width: 0, height: h, rx: 8, style: tone === "amber" ? "fill: var(--colour-amber)" : `fill: var(--tone-${tone})` }, g);
    const text = sceneText(ctx, g, "", o.x, o.y + h / 2 + 9, { anchor: "middle", size: 28 });
    text.style.fill = "#14232B";
    return { key, rect, text };
  });
  const line = ctx.el("line", { x1: o.x + 100 * o.unit, y1: o.y - 22, x2: o.x + 100 * o.unit, y2: o.y + h + 22, style: "stroke: var(--tone-plan); stroke-width: 4; stroke-dasharray: 8 6" }, group);
  const set = (v, shown = ["claims", "commission", "other", "left"]) => {
    let left = o.x;
    for (const p of parts) {
      const value = p.key === "left" ? Math.max(0, v.left) : v[p.key];
      const on = shown.includes(p.key) && value > 0;
      const width = on ? value * o.unit : 0;
      p.rect.setAttribute("x", left);
      p.rect.setAttribute("width", Math.max(0, width - (on ? 3 : 0)));
      p.text.setAttribute("x", left + width / 2);
      p.text.textContent = on && width > 40 ? String(Math.round(value * 10) / 10) : "";
      left += width;
    }
  };
  return { group, line, set, hide() { for (const p of parts) { p.rect.setAttribute("width", 0); p.text.textContent = ""; } } };
}

/**
 * The money figure with a sign: positive in the profit tone, negative in the claims tone.
 *
 * @param {Element} node A text node.
 * @param {number} value The result.
 * @returns {void}
 */
export function ep10Signed(node, value) {
  node.textContent = tbMoney(value);
  node.style.fill = value < 0 ? "var(--tone-claims)" : "var(--tone-profit)";
}

/**
 * The partner scorecard as a table: a name column, then five figure columns that fade in by
 * column. Rows sit in the order given; `reorder` slides them into another order.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {Object[]} rows Partner rows from the bible (key, name, kind, premium, ...).
 * @param {{top: number, step: number}} o Header baseline and row spacing.
 * @returns {{cols: Object, rows: Object, reorder: function(string[]): Promise<void>}}
 */
export function ep10Table(ctx, parent, rows, o) {
  const defs = [["premium", 640, "Premium"], ["lr", 820, "Loss ratio"], ["comm", 1000, "Commission"], ["cr", 1180, "Combined"], ["result", 1420, "Result"]];
  const cols = {};
  for (const [key, x, label] of defs) {
    const head = sceneText(ctx, parent, label, x, o.top, { anchor: "end", size: 22, cls: "scene-note" });
    head.style.opacity = "0";
    cols[key] = [head];
  }
  const out = {};
  const order = rows.map((r) => r.key);
  rows.forEach((r, i) => {
    const y = o.top + 56 + i * o.step;
    const g = ctx.el("g", {}, parent);
    const box = ctx.el("rect", { x: 40, y: y - 40, width: 1440, height: o.step + 4, rx: 12, style: "fill: none; stroke: var(--colour-amber); stroke-width: 4; opacity: 0" }, g);
    sceneText(ctx, g, r.name, 60, y, { size: 30 });
    sceneText(ctx, g, r.kind, 60, y + 24, { size: 20, cls: "scene-note" });
    const text = { premium: tbMoney(r.premium), lr: `${r.loss_ratio_pct}%`, comm: `${r.commission_pct}%`, cr: String((Math.round(r.combined_pct * 10) / 10).toFixed(1)), result: tbMoney(r.result) };
    for (const [key, x] of defs) {
      const cell = sceneText(ctx, g, text[key], x, y, { anchor: "end", size: 30 });
      cell.style.opacity = "0";
      if (key === "result") cell.style.fill = r.result < 0 ? "var(--tone-claims)" : "var(--tone-profit)";
      if (key === "cr") cell.style.fill = r.combined_pct > 100 ? "var(--tone-claims)" : "var(--tone-profit)";
      cols[key].push(cell);
    }
    out[r.key] = { g, box, index: i };
  });
  return {
    cols, rows: out, order,
    async reorder(keys) {
      await Promise.all(keys.map(async (key, i) => {
        const dy = (i - out[key].index) * o.step;
        await ctx.animate(out[key].g, [{ transform: "translateY(0px)" }, { transform: `translateY(${dy}px)` }], { duration: 800, easing: "ease-in-out" });
        out[key].g.style.transform = `translateY(${dy}px)`;
      }));
    },
  };
}

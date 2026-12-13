/**
 * ep08_world.js — pictures Episode 8 (The Window) shares across its scenes: the window frame,
 * the comparison-site ranking board that reshuffles live, a one-line formula that builds term
 * by term, and a horizontal margin bar. Colours: young drivers keep their course tone; the
 * world's amber marks "us"; ember marks the rival that cut; money uses the course money tones.
 */

import { sceneText } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide } from "../../interfaces/formula/formula_draw.js";

/**
 * A faint window frame: two mullions and a sill, as if looking out at the market.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep08Window(ctx) {
  const group = ctx.el("g", { class: "ep08-window", style: "opacity: 0.22" });
  const line = "fill: none; stroke: var(--colour-teal); stroke-width: 3";
  ctx.el("rect", { x: 20, y: 20, width: 1560, height: 640, rx: 18, style: line }, group);
  ctx.el("line", { x1: 20, y1: 660, x2: 1580, y2: 660, style: "stroke: var(--colour-paper); stroke-width: 6" }, group);
  return group;
}

/**
 * The ranking board: one card per insurer, stacked cheapest first. Cards are positioned with a
 * CSS translate (no transform attribute), so moving them never fights the attribute.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w?: number, h?: number, gap?: number, rows: Array<{key: string, name: string, price: number}>}} o
 * @returns {{cards: Map<string, Object>, place: function(Object<string, number>, boolean=): Promise<void>, rankOf: function(string): number}}
 */
export function ep08Board(ctx, parent, o) {
  const w = o.w || 640;
  const h = o.h || 74;
  const step = h + (o.gap ?? 16);
  const cards = new Map();
  const prices = {};
  const badges = [];
  for (let i = 0; i < o.rows.length; i += 1) {
    badges.push(sceneText(ctx, parent, `${i + 1}`, o.x - 26, o.y + i * step + h / 2 + 12, { anchor: "end", size: 34, tone: "plan" }));
  }
  for (const row of o.rows) {
    const g = ctx.el("g", { class: "ep08-card" }, parent);
    const us = row.key === "us";
    const plate = ctx.el("rect", { x: o.x, y: 0, width: w, height: h, rx: 14,
      style: `fill: ${us ? "rgba(255,192,77,0.18)" : "rgba(255,255,255,0.07)"}; stroke: ${us ? "var(--colour-amber)" : "rgba(251,241,220,0.3)"}; stroke-width: ${us ? 4 : 2}` }, g);
    const name = sceneText(ctx, g, row.name, o.x + 28, h / 2 + 11, { size: 32 });
    if (us) name.style.fill = "var(--colour-amber)";
    const price = sceneText(ctx, g, tbMoney(row.price), o.x + w - 28, h / 2 + 11, { anchor: "end", size: 32 });
    cards.set(row.key, { g, plate, name, price, row });
    prices[row.key] = row.price;
  }
  const order = () => [...cards.keys()].sort((a, b) => prices[a] - prices[b]);
  const yOf = (key) => o.y + order().indexOf(key) * step;
  for (const [key, card] of cards) card.g.style.transform = `translate(0px, ${yOf(key)}px)`;
  return {
    cards, badges,
    rankOf: (key) => order().indexOf(key) + 1,
    /** Set new prices (by key) and slide every card to its new rank. */
    async place(next, slow = true) {
      const from = new Map([...cards.keys()].map((key) => [key, yOf(key)]));
      Object.assign(prices, next);
      for (const [key, value] of Object.entries(next)) cards.get(key).price.textContent = tbMoney(value);
      await Promise.all([...cards.entries()].map(async ([key, card]) => {
        const to = yOf(key);
        card.g.style.transform = `translate(0px, ${to}px)`;
        if (slow && from.get(key) !== to) {
          await ctx.animate(card.g, [{ transform: `translate(0px, ${from.get(key)}px)` }, { transform: `translate(0px, ${to}px)` }],
            { duration: 700, easing: "ease-in-out" });
        }
      }));
    },
  };
}

/**
 * A one-line formula from plain pieces: operators become fOp, numbers fNum, words fText.
 * Every piece gets an id (`<prefix>0`, `<prefix>1`, ...) and starts hidden, ready to build.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {Array<string|[string, string]>} pieces Text, or [text, tone].
 * @param {{x: number, y: number, size?: number, align?: string, prefix?: string}} o Placement.
 * @returns {{drawing: Object, ids: string[]}} The drawing and its ids in reading order.
 */
export function ep08Eq(ctx, parent, pieces, o) {
  const prefix = o.prefix || "q";
  const ids = [];
  const items = pieces.map((piece, i) => {
    const [text, tone] = Array.isArray(piece) ? piece : [piece, undefined];
    const id = `${prefix}${i}`;
    ids.push(id);
    if (["+", "−", "×", "÷", "="].includes(text)) return fOp(text, { id, tone });
    if (/^[−\d.,%]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: o.x, y: o.y, size: o.size || 44, align: o.align || "centre", parent });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/**
 * A horizontal bar of one policy's premium split into parts laid end to end, drawn to scale.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, scale: number, h?: number, parts: Array<{value: number, tone: string, label: string}>}} o
 * @returns {Element[]} One hidden group per part.
 */
export function ep08Split(ctx, parent, o) {
  const h = o.h || 64;
  let left = o.x;
  return o.parts.map((part) => {
    const width = Math.max(2, Math.abs(part.value) * o.scale);
    const g = ctx.el("g", { style: "opacity: 0" }, parent);
    ctx.el("rect", { x: left, y: o.y, width: Math.max(2, width - 3), height: h, rx: 8, style: `fill: var(--tone-${part.tone})` }, g);
    const label = sceneText(ctx, g, part.label, left + width / 2, o.y + h / 2 + 10, { anchor: "middle", size: 26 });
    label.style.fill = "#14232B";
    left += width;
    return g;
  });
}

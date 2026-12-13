/**
 * scenes_map.js — Episode 6, scene 6 and decision 3: a profitability map, segment by channel
 * (simulated cells that reconcile to each segment, each channel and the book). Cells appear,
 * take their heat colour, channel totals reconcile, thin cells are flagged; then the learner
 * picks the cell to grow, and the target segment lights up.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbSegments } from "../shared/tiny_book_draw.js";

const ep06M = bibleFigures.ep06.map;
const ep06Book = bibleFigures.tiny_book.book;
const ep06ChannelNames = { direct: "Direct", pcw: "Comparison sites" };
const ep06Cell = (seg, ch) => ep06M.cells.find((c) => c.segment === seg && c.channel === ch);
const ep06Heat = (lr) => (lr < 56 ? "var(--tone-profit)" : lr < 63 ? "var(--colour-amber)" : "var(--tone-claims)");
const ep06CellX = (j) => 400 + j * 330;
const ep06CellY = (i) => 140 + i * 104;
const ep06MapState = { cells: [], totals: null, thin: null, target: null, group: null };
const ep06Hot = ep06Cell(...ep06M.hottest);
const ep06Cool = ep06Cell(...ep06M.coolest);
const ep06Grow = ep06Cell(...ep06M.grow);
const ep06Name = (c) => `${c.name} ${c.channel === "direct" ? "buying direct" : "on comparison sites"}`;

/** The map: segment rows, channel columns, cells grey and hidden; totals and notes hidden. */
function ep06MapSetup(ctx) {
  ep06M.order.forEach((ch, j) => sceneText(ctx, ctx.root, ep06ChannelNames[ch], ep06CellX(j) + 155, 120, { anchor: "middle", size: 26 }));
  ep06MapState.cells = [];
  tbSegments().forEach((seg, i) => {
    sceneText(ctx, ctx.root, seg.name, 390, ep06CellY(i) + 58, { anchor: "end", size: 28, tone: seg.tone });
    ep06M.order.forEach((ch, j) => {
      const c = ep06Cell(seg.key, ch);
      const g = ctx.el("g", { style: "opacity: 0" });
      const rect = ctx.el("rect", { x: ep06CellX(j), y: ep06CellY(i), width: 310, height: 94, rx: 12, style: "fill: rgba(255,255,255,0.12)" }, g);
      const lr = sceneText(ctx, g, tbPct(c.loss_ratio_pct), ep06CellX(j) + 155, ep06CellY(i) + 50, { anchor: "middle", size: 36 });
      const sub = sceneText(ctx, g, `${tbMoney(c.pif)} policies · ${c.expected_claims} claims`, ep06CellX(j) + 155, ep06CellY(i) + 80, { anchor: "middle", size: 18 });
      const dash = ctx.el("rect", { x: ep06CellX(j) - 5, y: ep06CellY(i) - 5, width: 320, height: 104, rx: 15,
        style: "fill: none; stroke: var(--colour-paper); stroke-width: 3; stroke-dasharray: 10 8; opacity: 0" }, g);
      ep06MapState.cells.push({ c, g, rect, lr, sub, dash });
    });
  });
  const totals = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, totals, "Channel", 390, 610, { anchor: "end", size: 28 });
  ep06M.order.forEach((ch, j) => sceneText(ctx, totals, tbPct(ep06M.channels[ch].loss_ratio_pct), ep06CellX(j) + 155, 612, { anchor: "middle", size: 36, tone: "plan" }));
  ep06MapState.totals = totals;
  ep06MapState.thin = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep06MapState.thin, "dashed = thin:", 1120, 330, { size: 24 });
  sceneText(ctx, ep06MapState.thin, `under ${ep06M.thin_claims} claims`, 1120, 362, { size: 24 });
  ep06MapState.target = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep06MapState.target, "target segment", 1120, 200, { size: 28 }).style.fill = "var(--colour-amber)";
  sceneText(ctx, ep06MapState.target, "cool and credible", 1120, 234, { size: 22 });
}

/** Colour every cell by its heat. */
function ep06MapColour(ctx) {
  return Promise.all(ep06MapState.cells.map(({ c, rect, lr, sub }) => ctx.animate(rect, [{ fill: "rgba(255,255,255,0.12)" }, { fill: ep06Heat(c.loss_ratio_pct) }], { duration: 700 })
    .then(() => { rect.style.fill = ep06Heat(c.loss_ratio_pct); lr.style.fill = "#14232B"; sub.style.fill = "#14232B"; })));
}

/** Episode 6, scene 6. */
export const ep06Scene6 = {
  id: "ep06-s6",
  title: "The profitability map",
  kind: "film",
  setup: ep06MapSetup,
  beats: [
    {
      caption: "A profitability map lays results out two ways at once. Here, segment by channel: each cell is a loss ratio.",
      run: async (ctx) => { for (const cell of ep06MapState.cells) await sceneFadeIn(ctx, cell.g, 180); },
      more: "Simulated for the Tiny Book: each segment's policies are split between direct sales and comparison sites, with claims per policy that differ by channel. The cells add up exactly to each segment's policies and claims, to each channel's renewal invitations and to the book.",
    },
    {
      caption: `Colour shows where money is made. ${ep06Name(ep06Hot)} run hottest at ${tbPct(ep06Hot.loss_ratio_pct)}; ${ep06Name(ep06Grow).toLowerCase()} are cool at ${tbPct(ep06Grow.loss_ratio_pct)}.`,
      run: (ctx) => ep06MapColour(ctx),
    },
    {
      caption: `The channel totals, ${tbPct(ep06M.channels.direct.loss_ratio_pct)} and ${tbPct(ep06M.channels.pcw.loss_ratio_pct)}, add back to the book's ${tbPct(ep06Book.loss_ratio_pct)}. The map shows which segments make each channel what it is.`,
      run: (ctx) => sceneFadeIn(ctx, ep06MapState.totals, 500),
      more: ep06M.order.map((ch) => `${ep06M.channels[ch].name}: claims ${tbMoney(ep06M.channels[ch].claims)} ÷ premium ${tbMoney(ep06M.channels[ch].premium)} = ${tbPct(ep06M.channels[ch].loss_ratio_pct)}.`)
        .concat([`Together: ${tbMoney(ep06Book.claims)} ÷ ${tbMoney(ep06Book.gwp)} = ${tbPct(ep06Book.loss_ratio_pct)}. Comparison sites carry most of the young drivers, so part of their higher loss ratio is mix, not the channel itself.`]).join("\n\n"),
    },
    {
      caption: `${ep06Name(ep06Cool)} look best, ${tbPct(ep06Cool.loss_ratio_pct)}, but on only ${ep06Cool.expected_claims} claims. Credibility is low: never act on a thin cell alone.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06MapState.thin, 400);
        for (const cell of ep06MapState.cells.filter((x) => x.c.thin)) await sceneFadeIn(ctx, cell.dash, 400);
      },
      more: `A cell's loss ratio is only as reliable as its number of claims. With ${ep06Cool.expected_claims} claims, one large claim can move it by many points, so its ${tbPct(ep06Cool.loss_ratio_pct)} may be luck. Using credibility from the pricing course, blend a thin cell with its segment or channel before acting, or wait for more data.`,
    },
    {
      caption: "A target segment is one the book wants more of. A growth strategy grows cool, credible cells, and reprices or holds the hot ones.",
      run: (ctx) => ctx.animate(ep06MapState.cells.find((x) => x.c === ep06Hot).g, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 900 }),
      more: "A growth strategy says where the book will grow, how (price, channel, marketing) and what it will not chase. It follows the map: grow where margin is proven, fix or hold where it is not. Growth outside the targets is the classic way to celebrate volume while losing money.",
    },
  ],
};

const ep06D3Options = [ep06Cool, ep06Grow, ep06Hot].map((c, i) => ({ id: `${c.segment}-${c.channel}`, label: ep06Name(c), x: 1070, y: 150 + i * 120, width: 500, height: 96 }));
const ep06D3Answer = `${ep06Grow.segment}-${ep06Grow.channel}`;
const ep06D3Hints = {
  [`${ep06Cool.segment}-${ep06Cool.channel}`]: `Only ${ep06Cool.expected_claims} claims: too thin to trust its ${tbPct(ep06Cool.loss_ratio_pct)}. Look for a cool cell with plenty of claims.`,
  [`${ep06Hot.segment}-${ep06Hot.channel}`]: `The hottest cell, ${tbPct(ep06Hot.loss_ratio_pct)}: growing it adds claims faster than margin.`,
};

/** Episode 6, decision 3. */
export const ep06Decision3 = {
  id: "ep06-d3",
  title: "Which cell to grow?",
  kind: "decision",
  setup: (ctx) => {
    ep06MapSetup(ctx);
    for (const cell of ep06MapState.cells) {
      cell.g.style.opacity = "1";
      cell.rect.style.fill = ep06Heat(cell.c.loss_ratio_pct);
      cell.lr.style.fill = "#14232B";
      cell.sub.style.fill = "#14232B";
      if (cell.c.thin) cell.dash.style.opacity = "1";
    }
    ep06MapState.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Marketing can fund one push. Which cell should be the target segment?",
      run: async (ctx) => {
        for (;;) {
          ep06MapState.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep06MapState.group, prompt: "Which cell to grow?", options: ep06D3Options, answer: ep06D3Answer });
          if (chosen === ep06D3Answer) return;
          ctx.hint(ep06D3Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `${ep06Name(ep06Grow)}: cool at ${tbPct(ep06Grow.loss_ratio_pct)} and credible on ${ep06Grow.expected_claims} claims. Grow where the margin is proven, and keep watching the thin cells.`,
      run: async (ctx) => {
        ep06MapState.group.replaceChildren();
        const cell = ep06MapState.cells.find((x) => x.c === ep06Grow);
        cell.dash.style.stroke = "var(--colour-amber)";
        cell.dash.style.strokeDasharray = "none";
        cell.dash.style.strokeWidth = "6";
        await sceneFadeIn(ctx, cell.dash, 400);
        await sceneFadeIn(ctx, ep06MapState.target, 400);
      },
    },
  ],
};

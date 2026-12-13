/**
 * scenes_window.js — Episode 8, scenes 1-2 and decision 1: a rival's 5% cut reshuffles the
 * comparison-site ranking for one young driver; then where the book stands (relative price,
 * competitive position by segment, market share, quote share, a market index); then a reading
 * of the cheapest segment that must not treat the market's price as our loss cost.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, scenePill } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile, tbLineChart } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep08Window, ep08Board, ep08Eq, ep08Split } from "./ep08_world.js";

const ep08Rank = bibleFigures.ep08.ranking;
const ep08Pos = bibleFigures.ep08.position;
const ep08Shares = bibleFigures.ep08.shares;
const ep08Index = bibleFigures.ep08.market_index;
const ep08RivalA = ep08Rank.rows.find((r) => r.key === ep08Rank.cutter);
const ep08Ordinal = ["", "first", "second", "third", "fourth", "fifth"];

const ep08S1State = { board: null, group: null, alert: null, asks: [] };

/** Scene 1 picture: the window and the ranking board as it was before the cut. */
function ep08S1Setup(ctx) {
  ep08Window(ctx);
  ep08S1State.group = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep08S1State.group, "One young driver's prices on a comparison site (illustrative)", 800, 110, { anchor: "middle", size: 26, cls: "scene-note" });
  ep08S1State.board = ep08Board(ctx, ep08S1State.group, { x: 480, y: 150, w: 640, h: 74, gap: 16,
    rows: ep08Rank.rows.map((r) => ({ key: r.key, name: r.name, price: r.before })) });
  ep08S1State.alert = scenePill(ctx, ctx.root, `Rival A −5%`, 1360, 250, { size: 34, tone: "claims" });
  ep08S1State.alert.style.opacity = "0";
  ep08S1State.asks = ["Follow?", "Partly follow?", "Hold?"].map((text, i) => {
    const pill = scenePill(ctx, ctx.root, text, 1360, 380 + i * 90, { size: 30, tone: "plan" });
    pill.style.opacity = "0";
    return pill;
  });
}

/** Episode 8, scene 1. */
export const ep08Scene1 = {
  id: "ep08-s1",
  title: "A rival moves",
  kind: "film",
  setup: ep08S1Setup,
  beats: [
    {
      caption: `July. Through the window: a comparison site lists five prices for one young driver, cheapest first. We rank ${ep08Ordinal[ep08Rank.rank_before]}.`,
      run: (ctx) => sceneFadeIn(ctx, ep08S1State.group, 700),
      more: {
        title: "One customer, five prices",
        text: [
          "A price-comparison site asks one customer's details once, collects a price from each insurer and lists them cheapest first. Our place in that list is our rank position (episode 4).",
          `For this young driver we quote ${tbMoney(ep08Rank.rows[0].before)}. Rival B is cheaper at ${tbMoney(ep08Rank.rows.find((r) => r.key === "b").before)}, so we sit ${ep08Ordinal[ep08Rank.rank_before]}. The prices are an illustration: every customer sees a different list, because every insurer rates each customer differently.`,
        ],
      },
    },
    {
      caption: `Rival A cuts its young-driver prices by 5%: ${tbMoney(ep08RivalA.before)} becomes ${tbMoney(ep08RivalA.after)}. The list reshuffles, and we drop to ${ep08Ordinal[ep08Rank.rank_after]}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08S1State.alert, 400);
        const card = ep08S1State.board.cards.get(ep08Rank.cutter);
        card.plate.style.stroke = "var(--colour-ember)";
        await ctx.countTo(card.price, ep08RivalA.before, ep08RivalA.after, 900, (v) => tbMoney(Math.round(v)));
        await ep08S1State.board.place({ [ep08Rank.cutter]: ep08RivalA.after });
      },
    },
    {
      caption: "Follow, partly follow, or hold? Before answering, see where we stand, what a cut would cost and what it would win.",
      run: async (ctx) => { for (const pill of ep08S1State.asks) await sceneFadeIn(ctx, pill, 300); },
    },
  ],
};

const ep08S2State = { eq: null, bars: [], tiles: null, chart: null, chartGroup: null };
const ep08BarBase = 430;
const ep08BarScale = 22;

/** Scene 2 picture: a formula line, four index bars around a 100 line, two tiles and a chart. */
function ep08S2Setup(ctx) {
  const young = ep08Pos.rows[0];
  ep08S2State.eq = ep08Eq(ctx, ctx.root, ["relative price", "=", tbMoney(young.ours), "÷", tbMoney(young.market), "×", "100", "=", [tbNum(young.index, 1), "young"]],
    { x: 800, y: 110, size: 44 });
  const guide = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: 90, y1: ep08BarBase, x2: 790, y2: ep08BarBase, style: "stroke: var(--tone-plan); stroke-width: 3; stroke-dasharray: 10 8" }, guide);
  sceneText(ctx, guide, "market = 100", 90, ep08BarBase + 32, { size: 22, tone: "plan" });
  ep08S2State.bars = [guide, ...ep08Pos.rows.map((row, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const cx = 210 + i * 170;
    const hgt = Math.abs(row.gap_pct) * ep08BarScale;
    const up = row.gap_pct > 0;
    ctx.el("rect", { x: cx - 45, y: up ? ep08BarBase - hgt : ep08BarBase, width: 90, height: hgt, rx: 6, style: `fill: var(--tone-${row.key})` }, g);
    sceneText(ctx, g, tbNum(row.index, 1), cx, up ? ep08BarBase - hgt - 14 : ep08BarBase + hgt + 32, { anchor: "middle", size: 26, tone: row.key });
    sceneText(ctx, g, row.name.split(" ")[0], cx, 640, { anchor: "middle", size: 22 });
    return g;
  })];
  ep08S2State.tiles = ctx.el("g", { style: "opacity: 0" });
  tbTile(ctx, ep08S2State.tiles, { x: 880, y: 180, w: 300, h: 150, label: "market share", value: tbPct(ep08Shares.market_share_pct), tone: "premium" });
  tbTile(ctx, ep08S2State.tiles, { x: 1220, y: 180, w: 300, h: 150, label: "quote share", value: tbPct(ep08Shares.quote_share_pct), tone: "premium" });
  sceneText(ctx, ep08S2State.tiles, "illustrative", 1200, 360, { anchor: "middle", size: 20, cls: "scene-note" });
  ep08S2State.chartGroup = ctx.el("g", { style: "opacity: 0" });
  ep08S2State.chart = tbLineChart(ctx, ep08S2State.chartGroup, { x: 960, y: 420, w: 540, h: 170, xMin: 0, xMax: ep08Index.values.length - 1, yMin: 96, yMax: 102,
    series: [{ points: ep08Index.values.map((v, i) => [i, v]), tone: "young" }],
    xLabels: ep08Index.months.map((m, i) => [i, m]).filter((_, i) => i % 2 === 0 || i === ep08Index.values.length - 1),
    yLabels: [[96, "96"], [100, "100"]] });
  sceneText(ctx, ep08S2State.chartGroup, "market index, young drivers (simulated)", 1230, 400, { anchor: "middle", size: 22, cls: "scene-note" });
}

/** Episode 8, scene 2. */
export const ep08Scene2 = {
  id: "ep08-s2",
  title: "Where we stand",
  kind: "film",
  setup: ep08S2Setup,
  beats: [
    {
      caption: `Relative price is our price over the market's average for similar customers, times 100. Young drivers: ${tbMoney(ep08Pos.rows[0].ours)} ÷ ${tbMoney(ep08Pos.rows[0].market)} × 100 = ${tbNum(ep08Pos.rows[0].index, 1)}.`,
      run: (ctx) => formulaBuild(ctx, ep08S2State.eq.drawing, ep08S2State.eq.ids, { each: 260 }),
      more: {
        title: "Relative price",
        text: [
          "Relative price compares our price with what the market charges the same kind of customer. 100 means level with the market; above 100 we are dearer, below 100 cheaper.",
          `Young drivers: ${tbMoney(ep08Pos.rows[0].ours)} ÷ ${tbMoney(ep08Pos.rows[0].market)} = ${tbNum(ep08Pos.rows[0].ours / ep08Pos.rows[0].market, 4)}, times 100 is ${tbNum(ep08Pos.rows[0].index, 1)}: we charge about ${tbNum(ep08Pos.rows[0].gap_pct, 1)}% more than the market's average. The market averages here are an illustration.`,
        ],
      },
    },
    {
      caption: "Competitive position is that picture across segments: young drivers and families sit above the market, mature drivers and prestige cars below it.",
      run: async (ctx) => { for (const bar of ep08S2State.bars) await sceneFadeIn(ctx, bar, 300); },
      more: ep08Pos.rows.map((r) => `${r.name}: ${tbMoney(r.ours)} ÷ ${tbMoney(r.market)} × 100 = ${tbNum(r.index, 1)}.`).join("\n\n"),
    },
    {
      caption: `Market share is our premium as a share of the whole market's: ${tbPct(ep08Shares.market_share_pct)}. Quote share is the share of site searches we price: ${tbPct(ep08Shares.quote_share_pct)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep08S2State.tiles, 500),
      more: {
        title: "Two shares, two questions",
        text: [
          `Market share: ${tbMoney(ep08Shares.our_premium)} of our premium out of ${tbMoney(ep08Shares.market_premium)} in the market = ${tbPct(ep08Shares.market_share_pct)}. It says how big we are.`,
          `Quote share: we gave ${tbMoney(ep08Shares.our_quotes)} prices out of ${tbMoney(ep08Shares.site_searches)} searches on the sites = ${tbPct(ep08Shares.quote_share_pct)}. It says how often we are even in the race. Both market totals are illustrations.`,
        ],
      },
    },
    {
      caption: `A market index tracks the market's average price over time, January = 100. Simulated here: young-driver prices fell from ${tbNum(ep08Index.values[5], 1)} in June to ${tbNum(ep08Index.latest, 1)} in August.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep08S2State.chartGroup, 400); await ep08S2State.chart.draw(0, 1400); },
      more: `Published premium indices follow the average price customers pay or are quoted, month by month. They arrive late and average over many kinds of customer, so they confirm a trend rather than warn of it. Here ${tbNum(ep08Index.latest, 1)} ÷ ${tbNum(ep08Index.values[5], 1)} = a fall of about ${tbNum(-ep08Index.fall_from_june_pct, 1)}% since June.`,
    },
  ],
};

const ep08D1Options = [
  { id: "check", label: "Check our own loss cost before moving the price", x: 200, y: 300, width: 1200, height: 84 },
  { id: "raise", label: "Raise prestige prices to the market's at once", x: 200, y: 410, width: 1200, height: 84 },
  { id: "cut", label: "Cheapest wins: cut prestige prices further", x: 200, y: 520, width: 1200, height: 84 },
];
const ep08D1Hints = {
  raise: "The market's price is not our loss cost. Rivals may know less than we do, or be wrong.",
  cut: "Cheap only wins if the price still pays for claims and costs. Look at our own numbers first.",
};
const ep08D1State = { group: null };
const ep08Prestige = ep08Pos.rows.find((r) => r.key === "prestige");
const ep08PrestigeSeg = bibleFigures.tiny_book.segments.prestige;

/** Ask until the learner reads the cheap segment through our own loss cost. */
async function ep08D1Ask(ctx) {
  for (;;) {
    ep08D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep08D1State.group, prompt: "What is the right reading?", options: ep08D1Options, answer: "check" });
    if (chosen === "check") return;
    ctx.hint(ep08D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 8, decision 1. */
export const ep08Decision1 = {
  id: "ep08-d1",
  title: "The cheapest segment",
  kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `Prestige cars: ours ${tbMoney(ep08Prestige.ours)}, market ${tbMoney(ep08Prestige.market)}, relative price ${tbNum(ep08Prestige.index, 1)}`, 800, 170, { anchor: "middle", size: 34, tone: "prestige" });
    ep08D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Prestige cars sit at ${tbNum(ep08Prestige.index, 1)}: we are the cheapest of our segments against the market. What is the right reading?`,
      run: (ctx) => ep08D1Ask(ctx),
    },
    {
      caption: `Prestige cars run at a ${tbPct(ep08PrestigeSeg.loss_ratio_pct)} loss ratio, our lowest: cheap and still profitable. The market's price is a signal, never our loss cost.`,
      run: async (ctx) => {
        ep08D1State.group.replaceChildren();
        const seg = ep08PrestigeSeg;
        const parts = ep08Split(ctx, ctx.root, { x: 260, y: 300, scale: 1, h: 70, parts: [
          { value: seg.loss_cost, tone: "claims", label: `loss cost ${tbMoney(seg.loss_cost)}` },
          { value: seg.premium * 0.3, tone: "expense", label: `costs ${tbMoney(seg.premium * 0.3)}` },
          { value: seg.premium - seg.loss_cost - seg.premium * 0.3, tone: "profit", label: `margin ${tbMoney(seg.premium - seg.loss_cost - seg.premium * 0.3)}` }] });
        const market = ctx.el("g", { style: "opacity: 0" });
        ctx.el("line", { x1: 260 + ep08Prestige.market, y1: 270, x2: 260 + ep08Prestige.market, y2: 400, style: "stroke: var(--tone-plan); stroke-width: 4; stroke-dasharray: 10 8" }, market);
        sceneText(ctx, market, `market ${tbMoney(ep08Prestige.market)}`, 260 + ep08Prestige.market, 440, { anchor: "middle", size: 26, tone: "plan" });
        sceneText(ctx, market, `our price ${tbMoney(seg.premium)}`, 260, 260, { size: 26, tone: "premium" });
        const note = sceneText(ctx, ctx.root, `loss ratio ${tbPct(seg.loss_ratio_pct)} + 30 = ${tbNum(seg.combined_ratio_pct, 1)} of every 100`, 800, 540, { anchor: "middle", size: 40, tone: "profit" });
        note.style.opacity = "0";
        for (const part of parts) await sceneFadeIn(ctx, part, 350);
        await sceneFadeIn(ctx, market, 400);
        await sceneFadeIn(ctx, note, 500);
      },
      more: `Our prestige price of ${tbMoney(ep08PrestigeSeg.premium)} covers a loss cost of ${tbMoney(ep08PrestigeSeg.loss_cost)}: ${tbMoney(ep08PrestigeSeg.loss_cost)} ÷ ${tbMoney(ep08PrestigeSeg.premium)} = ${tbPct(ep08PrestigeSeg.loss_ratio_pct)}, plus 30 of running costs leaves ${tbNum(100 - ep08PrestigeSeg.combined_ratio_pct, 1)} of every 100. Raising to the market might add margin, but could lose good customers; the market's average may include rivals whose claims are worse than ours. Decide from our own loss cost first, and use the market's price to judge how much room there is.`,
    },
  ],
};

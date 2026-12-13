/**
 * scenes_open.js — Episode 1, scenes 1-2: the first morning on the desk, and the Tiny Book
 * introduced (what it is, why it is small, its four segments and its channels).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbSegments, tbArrow } from "../shared/tiny_book_draw.js";
import { ep01Backdrop, ep01Legend } from "./ep01_world.js";

const ep01Book = bibleFigures.tiny_book.book;
const ep01OpenState = { screens: [], words: [], count: null, unit: null, clock: null };

/** Scene 1 picture: a desk with three dark screens and a clock. */
function ep01DeskSetup(ctx) {
  ep01Backdrop(ctx);
  ctx.el("rect", { x: 300, y: 560, width: 1000, height: 28, rx: 8, style: "fill: var(--colour-amber); opacity: 0.85" });
  ep01OpenState.screens = [330, 650, 970].map((x) => ctx.el("rect", { x, y: 250, width: 300, height: 220, rx: 14,
    style: "fill: #000; stroke: var(--colour-paper); stroke-width: 3; opacity: 0.6" }));
  ep01OpenState.words = ["Profit", "Growth", "Customers", "Risk"].map((word, i) => {
    const node = sceneText(ctx, ctx.root, word, 260 + i * 360, 650 - 30, { anchor: "middle", size: 40, tone: "profit" });
    node.style.opacity = "0";
    return node;
  });
  ep01OpenState.clock = sceneText(ctx, ctx.root, "07:58", 800, 190, { anchor: "middle", size: 64 });
  ep01OpenState.count = sceneText(ctx, ctx.root, "", 800, 370, { anchor: "middle", size: 64, tone: "premium" });
  ep01OpenState.unit = sceneText(ctx, ctx.root, "policies", 800, 420, { anchor: "middle", size: 30, tone: "premium" });
  ep01OpenState.unit.style.opacity = "0";
}

/** Episode 1, scene 1. */
export const ep01Scene1 = {
  id: "ep01-s1",
  title: "Monday, 07:58",
  kind: "film",
  setup: ep01DeskSetup,
  beats: [
    {
      caption: "Monday, 07:58. You have just become the portfolio manager of a motor insurance book.",
      run: async (ctx) => {
        for (const screen of ep01OpenState.screens) {
          await ctx.animate(screen, [{ fill: "#000000" }, { fill: "#1B4D6B" }], { duration: 450 });
          screen.style.fill = "#1B4D6B";
        }
      },
      more: {
        title: "The portfolio manager",
        text: [
          "A portfolio manager owns the results of a group of insurance policies. In motor insurance that means every car policy of one kind the insurer holds.",
          "Owning the results means more than reporting them. The portfolio manager watches the numbers, works out what moved them, decides what to change and gets the change made by the teams who hold each tool.",
        ],
      },
    },
    {
      caption: "A book is every policy of one kind that an insurer holds. Yours is private cars, sold one year at a time.",
      run: async (ctx) => { await ctx.countTo(ep01OpenState.count, 0, ep01Book.pif, 1600, (v) => tbMoney(v)); await sceneFadeIn(ctx, ep01OpenState.unit, 300); },
      more: `Insurers call a group of similar policies a book, like a book of business. Yours holds ${tbMoney(ep01Book.pif)} private-car policies. Each lasts one year and brings in a premium; together they brought in ${tbMoney(ep01Book.gwp)} this year.`,
    },
    {
      caption: "The job is not to report on the book. It is to own its results: profit, growth, customers and risk.",
      run: async (ctx) => {
        for (const word of ep01OpenState.words) await sceneFadeIn(ctx, word, 350);
      },
    },
  ],
};

const ep01BookState = { dots: [], legend: [], pipes: null };

/** One dot for every 100 policies, in segment order: 10, 40, 30 and 5 dots. */
function ep01DotsSetup(ctx) {
  ep01BookState.dots = [];
  const group = ctx.el("g", { class: "ep01-dots" });
  let i = 0;
  for (const seg of tbSegments()) {
    for (let k = 0; k < seg.pif / 100; k += 1) {
      const col = i % 17;
      const row = Math.floor(i / 17);
      const dot = ctx.el("circle", { cx: 160 + col * 40, cy: 170 + row * 44, r: 15,
        style: "fill: var(--colour-paper); opacity: 0" }, group);
      ep01BookState.dots.push({ dot, tone: seg.tone });
      i += 1;
    }
  }
  sceneText(ctx, ctx.root, "each dot = 100 policies", 160, 440, { size: 22, cls: "scene-note" });
  ep01BookState.legend = ep01Legend(ctx, ctx.root, 960, 190, true);
  ep01BookState.pipes = ctx.el("g", { style: "opacity: 0" });
  const pipes = [["Our website", 520], ["Our phone line", 580], ["Firms that sell for us", 640]];
  for (const [label, y] of pipes) {
    sceneText(ctx, ep01BookState.pipes, label, 960, y, { size: 26, tone: "plan" });
    tbArrow(ctx, ep01BookState.pipes, 940, y - 9, 840, 420, "plan");
  }
}

/** Episode 1, scene 2. */
export const ep01Scene2 = {
  id: "ep01-s2",
  title: "Meet the Tiny Book",
  kind: "film",
  setup: ep01DotsSetup,
  beats: [
    {
      caption: `This course runs on one small book, the Tiny Book: ${tbMoney(ep01Book.pif)} policies, small enough to check every figure by hand.`,
      run: async (ctx) => {
        await Promise.all(ep01BookState.dots.map(({ dot }, i) => ctx.animate(dot,
          [{ opacity: 0 }, { opacity: 0.9 }], { duration: 300, delay: i * 12 })));
        for (const { dot } of ep01BookState.dots) dot.style.opacity = "0.9";
      },
      more: {
        title: "Why a tiny book?",
        text: [
          `A real motor book can hold hundreds of thousands of policies. The Tiny Book holds ${tbMoney(ep01Book.pif)}, so every total can be added up by hand and every ratio checked with a calculator.`,
          "The arithmetic is exactly the same at any size: a ratio of 60.5% means the same thing for 8,500 policies as for 850,000. Every episode returns to this one book, so you always know where a number came from.",
        ],
      },
    },
    {
      caption: "Its policies fall into four segments: groups of customers with similar risks, priced and watched separately.",
      run: async (ctx) => {
        for (const { dot, tone } of ep01BookState.dots) dot.style.fill = `var(--tone-${tone})`;
        for (const g of ep01BookState.legend) {
          await ctx.animate(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
          g.style.opacity = "1";
        }
      },
      more: "A segment is a group of policies whose customers share features that drive risk, such as age, family or type of car. Because they behave differently, each segment has its own prices and its own results, and the portfolio manager watches each one separately as well as the book as a whole.",
    },
    {
      caption: "Young drivers, mature drivers, families and prestige cars. Each segment keeps its colour for the whole course.",
      run: (ctx) => ctx.wait(800),
    },
    {
      caption: "Customers reach the book through channels: the routes by which a policy is sold, such as your own website or phone line.",
      run: (ctx) => sceneFadeIn(ctx, ep01BookState.pipes, 700),
      more: "A channel is a route by which customers buy: your own website, your phone line, or other firms that sell on your behalf. Channels differ in cost and in the customers they bring, which is why later episodes watch each one separately (episodes 4 and 10).",
    },
  ],
};

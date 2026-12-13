/**
 * scenes_rhythm.js — Episode 1, scenes 6-7 and decision 3: trading and the business rhythm
 * (five rings from daily to annual), appetite and what good looks like, and a price idea
 * that must go through the right people.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbSegments, tbNum } from "../shared/tiny_book_draw.js";
import { bibleFigures } from "../bible/figures.js";

/** The five cadences, innermost first: name and the question each one asks. */
const ep01Cadences = [
  ["Daily", "Is anything broken?"],
  ["Weekly", "Are we trading to plan?"],
  ["Monthly", "Are results on course?"],
  ["Quarterly", "What do the new estimates say?"],
  ["Annually", "Where next, and with what limits?"],
];
const ep01RhythmState = { rings: [] };

/** Five rings around a centre point; each with its name and question, hidden. */
function ep01RhythmSetup(ctx) {
  const cx = 470;
  const cy = 360;
  ep01RhythmState.rings = ep01Cadences.map(([name, question], i) => {
    const r = 60 + i * 55;
    const g = ctx.el("g", { style: "opacity: 0" });
    const colour = `var(--colour-${["amber", "teal", "plum", "lime-gold", "ember"][i]})`;
    ctx.el("circle", { cx, cy, r, style: `fill: none; stroke: ${colour}; stroke-width: 10; opacity: 0.85` }, g);
    const y = 150 + i * 92;
    sceneText(ctx, g, name, 890, y, { size: 32 }).style.fill = colour;
    sceneText(ctx, g, question, 1110, y, { size: 26, tone: "plan" });
    return g;
  });
}

/** Episode 1, scene 6. */
export const ep01Scene6 = {
  id: "ep01-s6",
  title: "The rhythm of the job",
  kind: "film",
  setup: ep01RhythmSetup,
  beats: [
    {
      caption: "Trading is the day-to-day work of winning and keeping customers at the right price: watching volumes and prices, then reacting.",
      run: (ctx) => sceneFadeIn(ctx, ep01RhythmState.rings[0], 500),
      more: "On a trading desk, someone watches how many customers ask for a price, how many buy and how many renew, minute by minute and day by day. When the numbers move, the question is why, and whether to react. Episodes 3 to 5 give you the tools.",
    },
    {
      caption: "The business rhythm: daily checks, a weekly trading meeting, monthly results, quarterly reviews and a yearly plan.",
      run: async (ctx) => { for (const ring of ep01RhythmState.rings.slice(1)) await sceneFadeIn(ctx, ring, 400); },
      more: {
        title: "A year of cadences",
        text: [
          "Daily: volumes and new customers by channel, competitor moves, system errors, big claims, fraud alerts.",
          "Weekly: the trading meeting. Volumes against plan, renewals, prices in force, actions and owners.",
          "Monthly: the results. Premium, policies, loss ratios by segment, claims trends, results against plan.",
          "Quarterly: reserving's latest estimates, the outlook for the year, prices and partners reviewed.",
          "Annually: next year's plan, the reinsurance renewal, the product review, appetite and limits.",
        ],
      },
    },
    {
      caption: "Each cadence asks its own question. Daily: is anything broken? Monthly: are results on course? Yearly: where next?",
      run: (ctx) => ctx.wait(800),
    },
  ],
};

const ep01AppetiteState = { blocks: [], fence: null, lamps: [] };

/** Four segment blocks inside a dashed fence, and four lamps for "good". */
function ep01AppetiteSetup(ctx) {
  ep01AppetiteState.blocks = tbSegments().map((seg, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: 140 + (i % 2) * 230, y: 150 + Math.floor(i / 2) * 170, width: 200, height: 140, rx: 16,
      style: `fill: var(--tone-${seg.tone}); opacity: 0.85` }, g);
    sceneText(ctx, g, seg.name, 240 + (i % 2) * 230, 230 + Math.floor(i / 2) * 170, { anchor: "middle", size: 24 }).style.fill = "#14232B";
    return g;
  });
  ep01AppetiteState.fence = ctx.el("rect", { x: 110, y: 120, width: 520, height: 400, rx: 24,
    style: "fill: none; stroke: var(--colour-paper); stroke-width: 4; stroke-dasharray: 18 12; opacity: 0" });
  ep01AppetiteState.lamps = ["Profitable", "Growing where intended", "Fair to customers", "No surprises"].map((label, i) => {
    const g = ctx.el("g", {});
    const lamp = ctx.el("circle", { cx: 860, cy: 170 + i * 110, r: 32, style: "fill: rgba(255,255,255,0.12)" }, g);
    sceneText(ctx, g, label, 915, 180 + i * 110, { size: 32 });
    return lamp;
  });
}

/** Episode 1, scene 7. */
export const ep01Scene7 = {
  id: "ep01-s7",
  title: "Appetite, and what good looks like",
  kind: "film",
  setup: ep01AppetiteSetup,
  beats: [
    {
      caption: "Appetite says which customers, and how much risk, the book wants. Growth outside it is not success.",
      run: async (ctx) => {
        for (const b of ep01AppetiteState.blocks) await sceneFadeIn(ctx, b, 250);
        await sceneFadeIn(ctx, ep01AppetiteState.fence, 500);
      },
      more: "An appetite is agreed with senior management: the customers the book wants to write, the ones it will not, and how much risk it may carry. It turns 'grow' into 'grow here, not there'. A segment can grow fast and still be bad news if it grows where the book did not want to be.",
    },
    {
      caption: "Good looks like this: profitable, growing where intended, fair to customers, and no surprises for anyone.",
      run: async (ctx) => {
        for (const lamp of ep01AppetiteState.lamps) {
          await ctx.animate(lamp, [{ fill: "rgba(255,255,255,0.12)" }, { fill: "#C8F25A" }], { duration: 350 });
        }
      },
      more: "No surprises means the people around the book hear about a problem from you, early, with a plan, rather than discovering it in the results. It is the measure most new portfolio managers forget.",
    },
  ],
};

/** Decision 3: a price idea. */
const ep01D3Answer = "evidence";
const ep01D3Options = [
  { id: "system", label: "Change the prices in the system yourself", x: 200, y: 260, width: 1200, height: 84 },
  { id: "evidence", label: "Take the evidence to pricing, and check it with compliance", x: 200, y: 370, width: 1200, height: 84 },
  { id: "wait", label: "Wait for the year-end results before doing anything", x: 200, y: 480, width: 1200, height: 84 },
];
const ep01D3Hints = {
  system: "You own the results, but pricing owns the prices: a change needs their analysis and approval.",
  wait: "Waiting a year lets a problem grow. Act now, through the right people.",
};
const ep01D3State = { group: null };

/** Ask until the learner routes the idea correctly. */
async function ep01D3Ask(ctx) {
  for (;;) {
    ep01D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep01D3State.group, prompt: "What do you do first?",
      options: ep01D3Options, answer: ep01D3Answer });
    if (chosen === ep01D3Answer) return;
    ctx.hint(ep01D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 1, decision 3. */
export const ep01Decision3 = {
  id: "ep01-d3",
  title: "Tuesday: a price idea",
  kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, "Young-driver numbers have fallen for three weeks. You want lower prices tomorrow.", 800, 170, { anchor: "middle", size: 30 });
    ep01D3State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Young-driver numbers are falling, and you want lower prices tomorrow. What do you do first?",
      run: (ctx) => ep01D3Ask(ctx),
    },
    {
      caption: "You own the results; other teams own the tools. Diagnose first, then act through the right people.",
      run: (ctx) => { ep01D3State.group.replaceChildren(); return ctx.wait(600); },
      more: `Pricing will ask why numbers fell (a rival's move, the season, a system fault) and what a lower price would cost in margin, using the young drivers' thin ${tbNum(bibleFigures.ep01.segments[0].left_per_100, 1)} of every 100. Compliance checks the change is fair to customers. Diagnose, estimate, agree, implement, measure: the cycle the rest of the course teaches.`,
    },
  ],
};

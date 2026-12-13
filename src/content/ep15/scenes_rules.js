/**
 * scenes_rules.js — Episode 15, scenes 1-2: the committee room (pricing committee, conduct risk,
 * fair pricing and customer outcomes), then three dated rules on a timeline (EU 2012, UK 2022,
 * UK 2023) and the vulnerable customer.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep15Backdrop, ep15Table, ep15Card } from "./ep15_world.js";

const ep15Rate = bibleFigures.ep15.paper.rate_pct;
const ep15RoomState = { room: null, paper: null, warn: null, pills: [] };

/** Scene 1: the table and seats, the proposal on the table, a warning and two pills, hidden. */
function ep15RoomSetup(ctx) {
  ep15Backdrop(ctx);
  ep15RoomState.room = ep15Table(ctx);
  ep15RoomState.paper = ep15Card(ctx, { x: 700, y: 336, w: 260, title: `Rate +${ep15Rate}%`, lines: [], size: 24 });
  ep15RoomState.warn = ctx.el("g", { style: "opacity: 0" });
  ctx.el("polygon", { points: "830,90 870,160 790,160", style: "fill: none; stroke: var(--colour-ember); stroke-width: 5; stroke-linejoin: round" }, ep15RoomState.warn);
  sceneText(ctx, ep15RoomState.warn, "!", 830, 150, { anchor: "middle", size: 40, tone: "challenge" });
  sceneText(ctx, ep15RoomState.warn, "conduct risk", 890, 145, { size: 30, tone: "challenge" });
  ep15RoomState.pills = [["fair pricing", 300], ["customer outcomes", 1300]].map(([text, x]) => {
    const pill = ctx.el("g", { style: "opacity: 0" });
    const w = text.length * 17 + 50;
    ctx.el("rect", { x: x - w / 2, y: 92, width: w, height: 52, rx: 26, style: "fill: none; stroke: var(--colour-lime-gold); stroke-width: 3" }, pill);
    sceneText(ctx, pill, text, x, 128, { anchor: "middle", size: 30, tone: "approved" });
    return pill;
  });
}

/** Episode 15, scene 1. */
export const ep15Scene1 = {
  id: "ep15-s1",
  title: "The Committee Room",
  kind: "film",
  setup: ep15RoomSetup,
  beats: [
    {
      caption: `December. Next year's +${ep15Rate}% rate change goes to the pricing committee: the people who must approve any change to prices, with the evidence in front of them.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15RoomState.room.table, 400);
        for (const seat of ep15RoomState.room.seats) await sceneFadeIn(ctx, seat.g, 160);
        await sceneFadeIn(ctx, ep15RoomState.room.you, 250);
        await ctx.animate(ep15RoomState.paper.g, [{ opacity: 0, transform: "translateX(420px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 700, easing: "ease-out" });
        ep15RoomState.paper.g.style.opacity = "1";
      },
      more: "A pricing committee is a standing group (typically pricing, actuarial, compliance, risk and finance, with a chair) that approves changes to prices and pricing models. It meets on a fixed rhythm and minutes every decision. The portfolio manager usually presents the paper and answers the challenges.",
    },
    {
      caption: "Conduct risk is the risk that the way the book is run harms customers. A committee means no single person decides what customers pay.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15RoomState.warn, 400);
        for (const seat of ep15RoomState.room.seats) {
          await ctx.animate(seat.disc, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 150 });
          seat.disc.style.fill = "var(--colour-teal)";
        }
      },
      more: "Conduct risk covers prices that exploit loyalty or confusion, products that do not do what customers think, poor claims handling and unclear communication. It is managed like any other risk: owned, measured with conduct MI (complaints, renewal price checks, claims outcomes) and reported to a committee.",
    },
    {
      caption: "Fair pricing: prices follow risk and cost, not loyalty, inertia or vulnerability. Customer outcomes: what customers actually get, judged from their side.",
      run: async (ctx) => { for (const pill of ep15RoomState.pills) await sceneFadeIn(ctx, pill, 400); },
      more: "Fair pricing does not mean everyone pays the same: a young driver with a powerful car costs more to insure and pays more. It means the differences have a reason in risk or cost. Customer outcomes ask what the customer received: a claim paid fairly and quickly, a price they could understand, help when they needed it.",
    },
  ],
};

const ep15Dated = bibleFigures.ep15.dated;
const ep15TimeState = { line: null, marks: [] };
/** Each rule's text in two lines, in date order. */
const ep15RuleLines = [
  ["Women and men may not be", "priced differently for the same risk"],
  ["A renewal may not cost more than", "the equivalent new-business price"],
  ["Consumer Duty: good outcomes,", "fair value, care for the vulnerable"],
];

/** Scene 2: a timeline with three dated markers, each hidden. */
function ep15TimeSetup(ctx) {
  ep15Backdrop(ctx);
  ep15TimeState.line = ctx.el("line", { x1: 140, y1: 330, x2: 1460, y2: 330, style: "stroke: var(--colour-paper); stroke-width: 4; opacity: 0" });
  ep15TimeState.marks = ep15Dated.map((rule, i) => {
    const x = 340 + i * 460;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("circle", { cx: x, cy: 330, r: 18, style: "fill: var(--colour-plum)" }, g);
    sceneText(ctx, g, rule.market, x, 230, { anchor: "middle", size: 44, tone: "rule" });
    sceneText(ctx, g, rule.date, x, 282, { anchor: "middle", size: 28 });
    ep15RuleLines[i].forEach((text, k) => sceneText(ctx, g, text, x, 400 + k * 36, { anchor: "middle", size: 24 }));
    return g;
  });
}

/** Episode 15, scene 2. */
export const ep15Scene2 = {
  id: "ep15-s2",
  title: "Rules with dates",
  kind: "film",
  setup: ep15TimeSetup,
  beats: [
    {
      caption: `Rules differ by market; three dated examples. In the ${ep15Dated[0].market} since ${ep15Dated[0].date}, insurers may not charge women and men differently for the same risk.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep15TimeState.line, 400); await sceneFadeIn(ctx, ep15TimeState.marks[0], 500); },
      more: `${ep15Dated[0].market}, ${ep15Dated[0].date}: after a ruling of the EU's Court of Justice, gender may no longer be used to set individual insurance prices. Insurers rebuilt their prices on other factors that genuinely drive risk, such as the car, how it is used and the driving record. The point applies in every market: a banned factor must not creep back in through a stand-in for it.`,
    },
    {
      caption: `In the ${ep15Dated[1].market} since ${ep15Dated[1].date}, a renewal may not exceed the equivalent new-business price: the price for a new customer with the same risk, via the same channel.`,
      run: (ctx) => sceneFadeIn(ctx, ep15TimeState.marks[1], 500),
      more: `${ep15Dated[1].market}, ${ep15Dated[1].date}: the regulator's pricing practices rules for home and motor insurance ended "price walking", where renewal prices crept up year after year for customers who did not shop around. Firms must check every renewal against the equivalent new-business price and keep records that show they did.`,
    },
    {
      caption: `In the ${ep15Dated[2].market} since ${ep15Dated[2].date}, the Consumer Duty asks for good outcomes, fair value and care for vulnerable customers: those whose circumstances make harm likelier.`,
      run: (ctx) => sceneFadeIn(ctx, ep15TimeState.marks[2], 500),
      more: `${ep15Dated[2].market}, ${ep15Dated[2].date}: the Consumer Duty sets a higher standard for firms selling to retail customers: products that meet their needs, fair value, communications they can understand and support they can use. A vulnerable customer is someone whose health, life events, money troubles or low confidence make them more likely to be harmed, for example a bereaved customer renewing a late partner's policy.`,
    },
  ],
};

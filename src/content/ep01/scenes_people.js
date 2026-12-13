/**
 * scenes_people.js — Episode 1, scenes 4-5 and decision 2: the levers a portfolio manager
 * can pull (and through whom), the stakeholders around the book, and a morning of four
 * messages to route to the right team (drag to slot).
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";

/** The six levers: what it is, and the team that holds it. */
const ep01Levers = [
  [["Price", ""], "with pricing"],
  [["Acceptance", "rules"], "with underwriting"],
  [["Product and", "discounts"], "with product"],
  [["Channels and", "marketing"], "with distribution"],
  [["Claims", "initiatives"], "with claims"],
  [["Reinsurance", ""], "with reinsurance"],
];
const ep01LeverState = { levers: [], gauges: null, needles: [] };

/** Six levers in a row, each a slot with a knob, its name and its team. */
function ep01LeverSetup(ctx) {
  ep01LeverState.levers = ep01Levers.map(([name, team], i) => {
    const x = 170 + i * 252;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: x - 14, y: 150, width: 28, height: 230, rx: 14, style: "fill: rgba(255,255,255,0.1)" }, g);
    const knob = ctx.el("circle", { cx: x, cy: 340, r: 30, style: "fill: var(--colour-amber)" }, g);
    name.forEach((line, k) => { if (line) sceneText(ctx, g, line, x, 425 + k * 32, { anchor: "middle", size: 26 }); });
    const who = sceneText(ctx, g, team, x, 500, { anchor: "middle", size: 22, tone: "plan" });
    who.style.opacity = "0";
    return { g, knob, who };
  });
  ep01LeverState.gauges = ctx.el("g", { style: "opacity: 0" });
  ep01LeverState.needles = [["Margin", 560], ["Customers", 1040]].map(([label, x]) => {
    ctx.el("path", { d: `M ${x - 70} 630 A 70 70 0 0 1 ${x + 70} 630`, style: "fill: none; stroke: rgba(251,241,220,0.4); stroke-width: 10" }, ep01LeverState.gauges);
    sceneText(ctx, ep01LeverState.gauges, label, x + 100, 632, { size: 24 });
    return ctx.el("line", { x1: x, y1: 630, x2: x, y2: 575, style: "stroke: var(--colour-amber); stroke-width: 6; stroke-linecap: round; transform-origin: " + x + "px 630px" }, ep01LeverState.gauges);
  });
}

/** Light a range of levers' team labels. */
async function ep01LeverTeams(ctx, from, to) {
  for (let i = from; i < to; i += 1) {
    const lever = ep01LeverState.levers[i];
    await ctx.animate(lever.knob, [{ transform: "translateY(0px)" }, { transform: "translateY(-150px)" }], { duration: 400, easing: "ease-out" });
    await sceneFadeIn(ctx, lever.who, 250);
  }
}

/** Episode 1, scene 4. */
export const ep01Scene4 = {
  id: "ep01-s4",
  title: "Your levers",
  kind: "film",
  setup: ep01LeverSetup,
  beats: [
    {
      caption: "Levers are the things you can pull to change the book's results. You hold almost none of them alone.",
      run: async (ctx) => { for (const l of ep01LeverState.levers) await sceneFadeIn(ctx, l.g, 220); },
      more: "Each lever belongs to a team. The portfolio manager decides that a lever should move, makes the case with evidence and agrees the change with the team that holds it. That is why knowing who holds what matters as much as knowing the numbers.",
    },
    {
      caption: "Price, through the pricing team. Acceptance rules, through underwriting. Product features and discounts, through product.",
      run: (ctx) => ep01LeverTeams(ctx, 0, 3),
    },
    {
      caption: "Channels and marketing, with distribution. Claims initiatives, with the claims team. Reinsurance, with the reinsurance team.",
      run: (ctx) => ep01LeverTeams(ctx, 3, 6),
    },
    {
      caption: "Every lever moves more than one thing. A price rise lifts margin but can lose customers, so you weigh both.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01LeverState.gauges, 400);
        const [margin, customers] = ep01LeverState.needles;
        await Promise.all([
          ctx.animate(margin, [{ transform: "rotate(0deg)" }, { transform: "rotate(50deg)" }], { duration: 900, easing: "ease-out" }),
          ctx.animate(customers, [{ transform: "rotate(0deg)" }, { transform: "rotate(-45deg)" }], { duration: 900, easing: "ease-out" }),
        ]);
      },
      more: "A higher price brings more premium from each customer who stays, but some customers will buy elsewhere. A tighter acceptance rule removes risky customers but also removes their premium. Choosing a lever means estimating both effects before pulling it, then measuring what actually happened (episode 11).",
    },
  ],
};

/** The stakeholders around "you", clockwise from the top. */
const ep01Teams = ["Pricing", "Reserving", "Underwriting", "Claims", "Finance", "Distribution",
  "Marketing", "Data and IT", "Compliance", "Risk", "Reinsurance", "Senior management"];
const ep01HubState = { nodes: [] };

/** A hub: you in the centre, twelve teams in a ring. */
function ep01HubSetup(ctx) {
  const cx = 800;
  const cy = 360;
  ctx.el("circle", { cx, cy, r: 70, style: "fill: var(--colour-amber)" });
  sceneText(ctx, ctx.root, "You", cx, cy + 12, { anchor: "middle", size: 36 }).style.fill = "#14232B";
  ep01HubState.nodes = ep01Teams.map((name, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / ep01Teams.length;
    const x = cx + Math.cos(a) * 470;
    const y = cy + Math.sin(a) * 255;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("line", { x1: cx + Math.cos(a) * 80, y1: cy + Math.sin(a) * 80, x2: x, y2: y, class: "scene-line" }, g);
    const plate = ctx.el("rect", { x: x - 130, y: y - 26, width: 260, height: 52, rx: 26, style: "fill: #1C3A63; stroke: var(--colour-teal); stroke-width: 2" }, g);
    sceneText(ctx, g, name, x, y + 9, { anchor: "middle", size: 24 });
    return { g, plate, name };
  });
}

/** Brighten the named teams. */
async function ep01HubLight(ctx, names) {
  for (const node of ep01HubState.nodes.filter((n) => names.includes(n.name))) {
    node.plate.style.fill = "#23708A";
    await ctx.wait(200);
  }
}

/** Episode 1, scene 5. */
export const ep01Scene5 = {
  id: "ep01-s5",
  title: "The people around the book",
  kind: "film",
  setup: ep01HubSetup,
  beats: [
    {
      caption: "Stakeholders are the teams whose work moves the book, or who must agree to a change. Yours surround you.",
      run: async (ctx) => { for (const n of ep01HubState.nodes) await sceneFadeIn(ctx, n.g, 160); },
    },
    {
      caption: "Pricing builds the prices. Reserving estimates what this year's claims will finally cost. Finance keeps the accounts.",
      run: (ctx) => ep01HubLight(ctx, ["Pricing", "Reserving", "Finance"]),
      more: "From the pricing and reserving courses: pricing turns expected claims and costs into prices for each customer; reserving estimates the final cost of claims, including those not yet reported. The portfolio manager uses both every month: prices decide what comes in, reserves decide what this year's results really are.",
    },
    {
      caption: "Compliance and risk check that a change is fair and within limits. Senior management sets the targets you answer for.",
      run: (ctx) => ep01HubLight(ctx, ["Compliance", "Risk", "Senior management"]),
    },
  ],
};

/** Decision 2: four messages, four teams. */
const ep01D2Items = [
  { id: "volumes", label: "Volumes −40%", x: 300, y: 185, width: 420, height: 64 },
  { id: "rival", label: "Rival price move", x: 300, y: 295, width: 420, height: 64 },
  { id: "claim", label: "2m injury claim", x: 300, y: 405, width: 420, height: 64 },
  { id: "partner", label: "Partner request", x: 300, y: 515, width: 420, height: 64 },
];
const ep01D2Targets = [
  { id: "it", label: "Data and IT", colour: "var(--colour-teal)", x: 760, y: 140, width: 760, height: 90 },
  { id: "pricing", label: "Pricing", colour: "var(--colour-amber)", x: 760, y: 250, width: 760, height: 90 },
  { id: "claims", label: "Claims", colour: "var(--colour-ember)", x: 760, y: 360, width: 760, height: 90 },
  { id: "distribution", label: "Distribution", colour: "var(--colour-plum)", x: 760, y: 470, width: 760, height: 90 },
];
const ep01D2Pairs = { volumes: "it", rival: "pricing", claim: "claims", partner: "distribution" };
const ep01D2Hints = {
  volumes: "A sudden overnight fall is most often a broken website or rating error. Check the systems first.",
  rival: "A competitor's price move is a question for the team that builds your prices.",
  claim: "A very large claim is handled, and reserved, by the claims team first.",
  partner: "Payments to firms that sell for you are agreed by distribution.",
};
const ep01D2State = { group: null };

/** Episode 1, decision 2. */
export const ep01Decision2 = {
  id: "ep01-d2",
  title: "A morning on the desk",
  kind: "decision",
  setup: (ctx) => { ep01D2State.group = ctx.el("g", { class: "ep01-d2" }); },
  beats: [
    {
      caption: "08:30. Volumes fell 40% overnight; a rival lowered young-driver prices; a 2-million injury claim; a partner wants more per policy. Who first?",
      run: (ctx) => ctx.ask({ type: "drag", root: ep01D2State.group, prompt: "Who do you call first?",
        items: ep01D2Items, targets: ep01D2Targets, pairs: ep01D2Pairs, answer: ep01D2Pairs,
        hintFor: (id) => ep01D2Hints[id] }),
    },
    {
      caption: "Systems first for a sudden fall, pricing for a rival's move, claims for a big claim, distribution for a partner.",
      run: (ctx) => ctx.wait(600),
      more: "First calls are not only calls. After the systems check, pricing hears about the volume fall too; the big claim also goes to reserving (it changes this year's expected cost) and to reinsurance (it may be large enough to recover part of it, episode 14). The skill is knowing who must act first.",
    },
  ],
};

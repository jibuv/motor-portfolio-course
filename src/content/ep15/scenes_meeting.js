/**
 * scenes_meeting.js — Episode 15, scene 5 and decision 2: the committee paper and its five parts,
 * the members around it, and four challenges as speech bubbles; then the learner matches each
 * challenge to the evidence that answers it (drag to slot).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep15Backdrop, ep15Card, ep15Tone } from "./ep15_world.js";

const ep15P = bibleFigures.ep15.paper;
const ep15MeetMembers = ["Chair", "Pricing", "Actuarial", "Compliance", "Risk", "Finance"];
/** Each challenge and the member who raises it. */
const ep15Challenges = [["Why +" + ep15P.rate_pct + "%?", 2], ["What will it do?", 5], ["Is it fair?", 3], ["Who checked it?", 4]];
const ep15MeetState = { paper: null, members: [], bubbles: [] };

/** Scene 5: the paper (lines hidden), six members, four bubbles. */
function ep15MeetSetup(ctx) {
  ep15Backdrop(ctx);
  ep15MeetState.paper = ep15Card(ctx, { x: 80, y: 110, w: 520, title: `Paper: rate +${ep15P.rate_pct}% next year`,
    lines: ["1  The proposal", "2  The evidence", "3  The impact", "4  The fairness checks", "5  The sign-offs"], size: 28, gap: 64 });
  for (const line of ep15MeetState.paper.lines) line.style.opacity = "0";
  ep15MeetState.members = ep15MeetMembers.map((name, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 760 + i * 145;
    const disc = ctx.el("circle", { cx: x, cy: 170, r: 34, style: "fill: #6B4A3A; stroke: var(--colour-paper); stroke-width: 2" }, g);
    sceneText(ctx, g, name, x, 240, { anchor: "middle", size: 22 });
    return { g, x, disc };
  });
  ep15MeetState.bubbles = ep15Challenges.map(([text, who], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 720 + (i % 2) * 420;
    const y = 320 + Math.floor(i / 2) * 150;
    ctx.el("rect", { x, y, width: 380, height: 116, rx: 30, style: `fill: #2A1210; stroke: ${ep15Tone.challenge}; stroke-width: 3` }, g);
    sceneText(ctx, g, ep15MeetMembers[who], x + 190, y + 36, { anchor: "middle", size: 22, cls: "scene-note" });
    sceneText(ctx, g, text, x + 190, y + 84, { anchor: "middle", size: 34, tone: "challenge" });
    return { g, disc: ep15MeetState.members[who].disc };
  });
}

/** Episode 15, scene 5. */
export const ep15Scene5 = {
  id: "ep15-s5",
  title: "The committee meets",
  kind: "film",
  setup: ep15MeetSetup,
  beats: [
    {
      caption: `The paper asks for +${ep15P.rate_pct}% rate next year. A committee paper states the proposal, its evidence, its impact, the fairness checks and who has signed off.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15MeetState.paper.g, 400);
        for (const line of ep15MeetState.paper.lines) await sceneFadeIn(ctx, line, 250);
      },
      more: "A good paper is short and leads with the decision asked for. Then: why (the evidence, with data), what it will do (premium, volume, loss ratio, customers affected), whether it is fair (differentials, renewal checks, vulnerable customers), what could go wrong and how it will be watched, and who has reviewed it. Anything the committee must ask for is a weakness in the paper.",
    },
    {
      caption: "Around the table: chair, pricing, actuarial, compliance, risk and finance. You present; they challenge. A good paper answers before it is asked.",
      run: async (ctx) => { for (const m of ep15MeetState.members) await sceneFadeIn(ctx, m.g, 200); },
    },
    {
      caption: `Four challenges land: why +${ep15P.rate_pct}%? What will it do? Is it fair? Who checked it? Each needs evidence, not opinion.`,
      run: async (ctx) => {
        for (const b of ep15MeetState.bubbles) {
          b.disc.style.fill = ep15Tone.challenge;
          await ctx.animate(b.g, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" });
          b.g.style.opacity = "1";
        }
      },
      more: "Challenge is the committee's job, not a sign of distrust. Each member tests the part they know: actuarial the numbers, finance the effect on the plan, compliance the fairness, risk whether the change and its checks were reviewed properly. The chair makes sure the decision and its reasons are written down.",
    },
  ],
};

const ep15D2Items = [
  { id: "why", label: `Why +${ep15P.rate_pct}%?`, x: 300, y: 185, width: 420, height: 64 },
  { id: "what", label: "What will it do?", x: 300, y: 295, width: 420, height: 64 },
  { id: "fair", label: "Is it fair?", x: 300, y: 405, width: 420, height: 64 },
  { id: "who", label: "Who checked it?", x: 300, y: 515, width: 420, height: 64 },
];
const ep15D2Targets = [
  { id: "trail", label: "Sign-offs and the audit trail", colour: ep15Tone.approved, x: 760, y: 140, width: 760, height: 90 },
  { id: "adequacy", label: `Claims inflation ${ep15P.inflation_pct}% against the rate`, colour: ep15Tone.evidence, x: 760, y: 250, width: 760, height: 90 },
  { id: "checks", label: "Tenure gaps and renewal price checks", colour: ep15Tone.rule, x: 760, y: 360, width: 760, height: 90 },
  { id: "impact", label: "Premium, volume and loss ratio impact", colour: ep15Tone.proposal, x: 760, y: 470, width: 760, height: 90 },
];
const ep15D2Pairs = { why: "adequacy", what: "impact", fair: "checks", who: "trail" };
const ep15D2Hints = {
  why: "The case for a rate change is that claims costs are rising faster than prices.",
  what: "What a change will do is measured in premium, customers and the loss ratio.",
  fair: "Fairness is shown by who pays what for the same risk, and by renewal checks.",
  who: "Who checked it is answered by named approvals and a record of them.",
};
const ep15D2State = { group: null };

/** Episode 15, decision 2. */
export const ep15Decision2 = {
  id: "ep15-d2",
  title: "Answer the challenges",
  kind: "decision",
  setup: (ctx) => { ep15Backdrop(ctx); ep15D2State.group = ctx.el("g", { class: "ep15-d2" }); },
  beats: [
    {
      caption: "You hold four pieces of evidence. Drag each challenge to the evidence that answers it.",
      run: (ctx) => ctx.ask({ type: "drag", root: ep15D2State.group, prompt: "Match each challenge to its evidence",
        items: ep15D2Items, targets: ep15D2Targets, pairs: ep15D2Pairs, answer: ep15D2Pairs, hintFor: (id) => ep15D2Hints[id] }),
    },
    {
      caption: "Each challenge has its evidence. A paper missing any of the four should be sent back: a deferred decision is better than an unsupported approval.",
      run: (ctx) => ctx.wait(600),
      more: "When evidence is missing, a committee can defer, approve with conditions (for example 'approved once compliance confirms the renewal checks'), or reject. Whatever it decides, the minutes say why, so the reasoning can be checked later.",
    },
  ],
};

/**
 * capstone.js — The Forum's capstone: run the Tiny Book for a year. Six events arrive through
 * the year; for each the learner reads the evidence, diagnoses the cause and chooses the move,
 * then the hidden cause is revealed. Figures from bibleFigures.capstone (simulated year).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { labAsk, labOptions } from "../practice/lab_draw.js";
import { capQuestions } from "./capstone_questions.js";

const capF = bibleFigures.capstone;
const capState = { tiles: [], group: null };

/** Evidence tiles across the top, hidden, and a group for the choice. */
function capEvidence(ctx, title, tiles) {
  sceneText(ctx, ctx.root, title, 800, 80, { anchor: "middle", size: 32 });
  const w = 330;
  const gap = (1600 - tiles.length * w) / (tiles.length + 1);
  capState.tiles = tiles.map((t, i) => {
    const tile = tbTile(ctx, ctx.root, { x: gap + i * (w + gap), y: 110, w, h: 140, size: 40, ...t });
    tile.group.style.opacity = "0";
    return tile.group;
  });
  capState.group = ctx.el("g", {});
}

/** A capstone decision: show the evidence, ask, reveal. */
function capDecision(id, title, evidenceTitle, tiles, spec, reveal, more) {
  return {
    id, title, kind: "decision",
    setup: (ctx) => capEvidence(ctx, evidenceTitle, tiles),
    beats: [
      { caption: spec.caption, run: async (ctx) => { for (const t of capState.tiles) await sceneFadeIn(ctx, t, 250); } },
      { caption: spec.question, run: (ctx) => labAsk(ctx, capState.group, { prompt: spec.prompt, answer: spec.answer, options: labOptions(spec.options, 330), hints: spec.hints }) },
      { caption: reveal, run: (ctx) => ctx.wait(500), more },
    ],
  };
}

export const capScene1 = {
  id: "capstone-s1", title: "Your year", kind: "film",
  setup: (ctx) => {
    capState.tiles = ["Jan", "Apr", "Jun", "Aug", "Oct", "Dec"].map((m, i) => {
      const g = ctx.el("g", { style: "opacity: 0" });
      ctx.el("circle", { cx: 200 + i * 240, cy: 330, r: 46, style: "fill: var(--colour-amber)" }, g);
      sceneText(ctx, g, m, 200 + i * 240, 340, { anchor: "middle", size: 28 }).style.fill = "#14232B";
      return g;
    });
    ctx.el("line", { class: "tb-axis", x1: 150, y1: 330, x2: 1450, y2: 330 });
  },
  beats: [
    { caption: "The capstone: you run the Tiny Book for a whole year. The figures are simulated; the hidden causes are real kinds of trouble.",
      run: async (ctx) => { for (const t of capState.tiles) await sceneFadeIn(ctx, t, 200); },
      more: "Each event gives you evidence on screen. Read it, decide what is most likely going on and what to do, and only then is the cause revealed. Every skill from the sixteen episodes is used at least once: noise, mix, rate adequacy, competitors, reserving and the committee." },
    { caption: "Six events arrive through the year. For each: read the evidence, diagnose the cause, choose the move.",
      run: (ctx) => ctx.wait(600) },
  ],
};

const capA = capF.april;
const capJ = capF.june;
const capG = capF.august;
const capO = capF.october;
const capQ = capF.q3;
const capD = capF.december;

export const capDecisions = [
  capDecision("capstone-d1", "April: sales vanish", "April, week 2: price-comparison sales",
    [{ label: "Quotes this week", value: "normal", tone: "premium" }, { label: "Sales this week", value: `${capA.pcw_sales_week}`, tone: "claims" }, { label: "Usual sales a week", value: `${capA.pcw_sales_normal}`, tone: "plan" }],
    { caption: `Price-comparison quotes are normal, but sales fell to ${capA.pcw_sales_week} against about ${capA.pcw_sales_normal} a week. Direct sales are normal.`,
      question: "What is the most likely cause?", prompt: "Most likely cause?", answer: "system",
      options: [["system", "A rating or feed error on the comparison sites"], ["market", "The market fell this week"], ["price", "Our prices are suddenly too high"]],
      hints: { market: "Quotes held steady: the customers are still there.", price: "Prices did not change, and direct sales held." } },
    "It was a rating error: a broken feed showed prices no one could buy. Systems first, then pricing.",
    "Quotes held while sales on one channel collapsed and direct sales were normal: the signature of a system fault, not of the market or of price. A sudden overnight change with no price move points to systems first (episode 1, episode 4)."),
  capDecision("capstone-d2", "June: the loss ratio climbs", "June: claims by cover",
    [{ label: "Claim counts", value: "normal", tone: "plan" }, { label: "Accidental damage severity", value: `+${capJ.severity_pct}%`, tone: "claims" }, { label: "Loss ratio", value: tbPct(capJ.lr_after), tone: "claims" }],
    { caption: `Claim counts are normal, but the average accidental-damage claim is up ${capJ.severity_pct}%. The loss ratio is ${tbPct(capJ.lr_after)}.`,
      question: "What is going on?", prompt: "Diagnosis?", answer: "inflation",
      options: [["inflation", "Repair-cost inflation in accidental damage"], ["noise", "Noise: one bad month"], ["mix", "A shift towards young drivers"]],
      hints: { noise: "Counts are normal: the rise is in cost per claim, steadily.", mix: "Mix would move claim counts and premiums, not one cover's severity." } },
    `Repair inflation: ${capJ.severity_pct}% on a cover with ${capJ.ad_share_pct}% of claims adds about ${tbNum(capJ.lr_effect_pts, 1)} points.`,
    `${tbPct(capJ.lr_before)} × ${capJ.ad_share_pct}% × ${capJ.severity_pct}% = ${tbNum(capJ.lr_effect_pts, 1)} points, taking the loss ratio to ${tbPct(capJ.lr_after)}. Severity rising on one cover with normal counts is claims inflation (episode 7): take it to pricing for the trend assumption and to claims for the repair network.`),
  capDecision("capstone-d3", "August: a rival's price cut", "August: young drivers",
    [{ label: "Rival's price cut", value: `${capG.cut_pct}%`, tone: "young" }, { label: "Young loss ratio", value: tbPct(capG.young_lr), tone: "claims" }, { label: "Young: claims + costs", value: tbPct(capG.young_cr), tone: "expense" }],
    { caption: `A rival cut young-driver prices ${capG.cut_pct}%. Young drivers already use ${tbPct(capG.young_cr)} of every 100 on claims and costs.`,
      question: "Follow, partly follow, or hold?", prompt: "Your move?", answer: "hold",
      options: [["follow", "Match the 5% cut"], ["hold", "Hold price and watch volumes"], ["more", "Cut 10% to win the segment"]],
      hints: { follow: `Matching takes the loss ratio to ${tbPct(capG.match_lr)}: claims and costs ${tbPct(capG.match_cr)}, a loss.`, more: "Deeper cuts make the loss bigger on every policy you win." } },
    `Hold. Matching would push young drivers to ${tbPct(capG.match_lr)} + 30 = ${tbPct(capG.match_cr)}: a loss on every policy.`,
    `A 5% lower price with the same claims: ${tbPct(capG.young_lr)} ÷ 0.95 = ${tbPct(capG.match_lr)}. Add 30 of costs: ${tbPct(capG.match_cr)}, over 100. The rival may be mispricing; you do not have to follow it into losses (episode 8).`),
  capDecision("capstone-d4", "October: a spike", "October: young-driver claims",
    [{ label: "Claims this month", value: `${capO.count}`, tone: "young" }, { label: "Expected", value: tbNum(capO.expected, 2), tone: "plan" }, { label: "Standard deviation", value: tbNum(capO.sd, 2), tone: "plan" }],
    { caption: `${capO.count} young-driver claims against ${tbNum(capO.expected, 2)} expected: (${capO.count} − ${tbNum(capO.expected, 2)}) ÷ ${tbNum(capO.sd, 2)} = ${tbNum(capO.sds, 2)} standard deviations.`,
      question: "Act now, watch another month, or investigate data?", prompt: "Your move?", answer: "watch",
      options: [["act", "Raise young-driver prices now"], ["watch", "Amber: confirm the data, watch another month"], ["ignore", "Ignore it entirely"]],
      hints: { act: "Between 2 and 3 standard deviations happens by chance about once in 40 months: confirm first.", ignore: "Amber deserves a look and a watch, not nothing." } },
    `November came back at ${capO.november}. It was noise: acting would have repriced a segment on one unlucky month.`,
    "Amber (2 to 3 standard deviations) means confirm and watch; red (beyond 3) means investigate now. One amber month is weak evidence; two in a row is a signal (episode 3)."),
  capDecision("capstone-d5", "Q3: a better quarter?", "Q3: reserving's update",
    [{ label: "Accident-year loss ratio", value: tbPct(capQ.accident_lr), tone: "claims" }, { label: "Prior-year release", value: tbMoney(capQ.release), tone: "profit" }, { label: "Calendar-year loss ratio", value: tbPct(capQ.calendar_lr), tone: "premium" }],
    { caption: `The calendar-year loss ratio improved to ${tbPct(capQ.calendar_lr)}. Reserving released ${tbMoney(capQ.release)} from last year's claims.`,
      question: "Is this year's business better?", prompt: "Better business?", answer: "no",
      options: [["yes", "Yes: the loss ratio fell"], ["no", "No: this year's own loss ratio rose; the release flatters it"], ["unsure", "Cannot tell from this"]],
      hints: { yes: "Look at this year's own claims: the accident-year loss ratio.", unsure: "The two views on screen are enough to answer." } },
    `No. This year's own loss ratio is ${tbPct(capQ.accident_lr)}; the release takes ${tbNum(capQ.release_pts, 1)} points off the calendar view.`,
    `${tbMoney(capQ.release)} ÷ ${tbMoney(capQ.gwp)} = ${tbNum(capQ.release_pts, 1)} points; ${tbPct(capQ.accident_lr)} − ${tbNum(capQ.release_pts, 1)} = ${tbPct(capQ.calendar_lr)}. A release is good news about last year, not this year's business (episode 2).`),
  capDecision("capstone-d6", "December: the committee", "December: next year's rate",
    [{ label: "Claims inflation", value: tbPct(capD.inflation_pct), tone: "claims" }, { label: "Rate taken this year", value: tbPct(capD.rate_taken_pct), tone: "premium" }, { label: "Year-2 loss ratio if nothing", value: tbPct(capD.lr2_pct), tone: "claims" }],
    { caption: `Claims inflation runs at ${tbPct(capD.inflation_pct)}; this year's rate was ${tbPct(capD.rate_taken_pct)}. With no more rate the loss ratio reaches ${tbPct(capD.lr2_pct)}.`,
      question: "What goes to the pricing committee?", prompt: "Your paper", answer: "paper",
      options: [["paper", "+10% with evidence, segment impacts and a fairness check"], ["eight", "+8% again: it worked this year"], ["wait", "No change until the loss ratio settles"]],
      hints: { eight: `8% against 10% inflation leaves a ${tbNum(capD.gap_pct, 2)}% gap every year.`, wait: "Waiting lets the gap compound." } },
    "The committee approves +10%, with the fairness check attached. Your year is done.",
    `Rate needed to hold the loss ratio against ${tbPct(capD.inflation_pct)} inflation: ${tbPct(capD.rate_needed_pct)}. The paper shows the evidence, the impact by segment and on customers, the fairness check, and what will be measured afterwards (episode 15).`),
];

export const forumCapstoneEpisode = {
  id: "capstone", number: 17, title: "Run the Tiny Book for a year", world: "ep16", background: "#1D1442",
  kicker: "The capstone", blurb: "Six events in a simulated year: diagnose each, act, and report to the committee.", quizHeading: "The year-end review",
  scenes: [capScene1, ...capDecisions], quiz: capQuestions, sheet: { lines: [], terms: [] },
};

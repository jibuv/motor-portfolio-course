/**
 * questions_fraud.js — Episode 9 quiz, judgement at the gate: the right tool for a problem
 * group, red flags, naming the kind of fraud, a rule-impact check with one wrong line, and the
 * life of a rule in order. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { ep09Rnd } from "./questions_rules.js";

/** Q6. Which tool fits this group? */
export function ep09Q06(rng) {
  const kind = rng.pick(["decline", "loading", "excess"]);
  const lr = { decline: rng.int(105, 130), loading: rng.int(72, 80), excess: rng.int(80, 95) }[kind];
  const small = kind === "excess" ? "mostly small accidental-damage claims" : "claims of every size";
  const loading = ep09Rnd((lr / 70 - 1) * 100, 1);
  const why = {
    decline: `a ${formatFixed(loading, 1)}% loading would only break even and few would pay it: no fair, sellable price exists`,
    loading: `${lr} ÷ 70 asks for a ${formatFixed(loading, 1)}% loading, a modest and fair price for the extra risk`,
    excess: "the problem is many small claims, which a higher excess trims away",
  };
  return { id: "ep09-q06", concept: "Choosing decline, loading or excess", fromEpisode: 9, format: "choice",
    prompt: `A group runs at a ${lr}% loss ratio (costs 30%), with ${small}. Which tool fits best?`,
    picture: { kind: "table", title: "The group", header: ["Figure", "Value"], rows: [["Loss ratio", `${lr}%`], ["Break-even loading", `${formatFixed(loading, 1)}%`], ["Claims", kind === "excess" ? "mostly small" : "every size"]] },
    options: rng.shuffle([
      { id: "decline", text: "A decline rule", why: kind === "decline" ? `Right: ${why.decline}.` : `Not here: ${why[kind]}.` },
      { id: "loading", text: "A loading", why: kind === "loading" ? `Right: ${why.loading}.` : `Not here: ${why[kind]}.` },
      { id: "excess", text: "A higher excess", why: kind === "excess" ? `Right: ${why.excess}.` : `Not here: ${why[kind]}.` },
    ]), answer: kind,
    explain: `Break-even loading = ${lr} ÷ 70 − 1 = ${formatFixed(loading, 1)}%. Decline only where no fair price exists; load where a modest price rise covers the risk; raise the excess where small claims are the problem. Here: ${why[kind]}.` };
}

const ep09Flags = {
  ghost: ["Ghost broking", [["email", "Many policies share one email address or phone number"], ["cancel", "Policies cancelled within days of the sale"], ["card", "One payment card pays for many unrelated policies"]]],
  staged: ["A staged claim", [["early", "A claim days after the policy starts"], ["injuries", "Several passengers all claim for injury"], ["linked", "The drivers and witnesses turn out to know each other"]]],
};
const ep09NotFlags = [["young", "The driver is young"], ["night", "The crash happened at night"], ["new", "The customer is new to the insurer"]];

/** Q7. Red flags for one kind of fraud. */
export function ep09Q07(rng) {
  const key = rng.pick(Object.keys(ep09Flags));
  const [name, flags] = ep09Flags[key];
  const picked = rng.shuffle(flags).slice(0, 2);
  const nots = rng.shuffle(ep09NotFlags).slice(0, 2);
  return { id: "ep09-q07", concept: "Fraud red flags", fromEpisode: 9, format: "multiSelect",
    prompt: `Which of these are red flags for ${name.toLowerCase()}? Select all that apply.`,
    options: rng.shuffle([
      ...picked.map(([id, text]) => ({ id, text, why: `A red flag for ${name.toLowerCase()}: a reason to look closer, not proof.` })),
      ...nots.map(([id, text]) => ({ id, text, why: "Not a red flag: it describes many honest customers. Treating it as suspicious would be unfair." })),
    ]),
    answer: picked.map(([id]) => id),
    explain: `Red flags point to patterns fraud leaves behind (shared details, early claims, linked people). Ordinary features of honest customers are not flags. Pass flags to the counter-fraud team; never accuse on a hunch.` };
}

const ep09Types = [
  ["misrep", "Misrepresentation", "A parent insures a car as main driver although their son drives it every day."],
  ["application", "Application fraud", "Someone takes out cover in a stolen identity, with an invented clean claims history."],
  ["ghost", "Ghost broking", "A social-media seller offers cheap cover; the policy is cancelled a week later without the buyer knowing."],
  ["staged", "Staged claim", "A car brakes hard on purpose so the driver behind hits it, then four passengers claim for injury."],
];

/** Q8. Name the kind of fraud. */
export function ep09Q08(rng) {
  const [answer, name, story] = rng.pick(ep09Types);
  return { id: "ep09-q08", concept: "Kinds of fraud", fromEpisode: 9, format: "choice",
    prompt: `${story} What is this?`,
    options: rng.shuffle(ep09Types.map(([id, text]) => ({ id, text,
      why: id === answer ? `Right: this is ${text.toLowerCase()}.` : `Not this: the story is ${name.toLowerCase()}.` }))),
    answer,
    explain: "Misrepresentation: a false or missing answer at quote. Application fraud: deliberate deception to get cover, such as a false identity. Ghost broking: fake sellers of insurance. Staged claim: a crash caused or invented for a payout." };
}

/** Q9. Spot the wrong line in a rule-impact check. */
export function ep09Q09(rng) {
  const premium = rng.int(30, 80) * 100000;
  const claims = ep09Rnd(premium * rng.int(58, 68) / 100, 0);
  const cut = ep09Rnd(premium * 0.03, 0);
  const cutClaims = ep09Rnd(cut * 1.1, 0);
  const lr = ep09Rnd(((claims - cutClaims) / (premium - cut)) * 100, 1);
  const wrong = rng.pick(["prem", "claims", "left", "lr"]);
  const m = formatThousands;
  const lines = [
    { id: "prem", text: `Declined premium = ${m(premium)} × 3% = ${m(wrong === "prem" ? cut * 10 : cut)}` },
    { id: "claims", text: `Their claims = ${m(cut)} × 1.10 = ${m(wrong === "claims" ? cut : cutClaims)}` },
    { id: "left", text: `Claims left = ${m(claims)} − ${m(cutClaims)} = ${m(wrong === "left" ? claims + cutClaims : claims - cutClaims)}` },
    { id: "lr", text: `Loss ratio = ${m(claims - cutClaims)} ÷ ${m(premium - cut)} = ${formatFixed(wrong === "lr" ? ep09Rnd((claims - cutClaims) / premium * 100, 1) : lr, 1)}%` },
  ];
  const fix = { prem: `${m(premium)} × 3% = ${m(cut)}`, claims: `${m(cut)} × 1.10 = ${m(cutClaims)}`, left: `${m(claims)} − ${m(cutClaims)} = ${m(claims - cutClaims)}`, lr: `${m(claims - cutClaims)} ÷ ${m(premium - cut)} = ${formatFixed(lr, 1)}% (divide by the premium that remains)` }[wrong];
  return { id: "ep09-q09", concept: "Checking a rule's impact", fromEpisode: 9, format: "spotError",
    prompt: `A book has premium ${m(premium)} and claims ${m(claims)}. A rule declines 3% of premium at a 110% loss ratio. Which line of the check is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}.` };
}

const ep09Life = [
  ["find", "Find the group and measure its loss ratio"],
  ["price", "Check whether a fair price could carry it"],
  ["write", "Write the rule, its reason and its expected effect"],
  ["watch", "Watch declines, overrides and leakage"],
  ["review", "Review the rule's results on a fixed timetable"],
];

/** Q10. The life of a rule, in order. */
export function ep09Q10(rng) {
  let items = rng.shuffle(ep09Life.map(([id, text]) => ({ id, text })));
  while (items.every((item, i) => item.id === ep09Life[i][0])) items = rng.shuffle(items);
  return { id: "ep09-q10", concept: "The life of an underwriting rule", fromEpisode: 9, format: "order",
    prompt: "Put the life of a new underwriting rule in order.",
    items, answer: ep09Life.map(([id]) => id),
    explain: "Measure the problem; check whether pricing could solve it; write the rule with its reason and expected effect; watch its declines, overrides and leakage; review it on a timetable so it does not drift out of date." };
}

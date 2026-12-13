/**
 * questions_job.js — Episode 1 quiz, the job itself: the segment closest to loss, levers,
 * who to call, the business rhythm, appetite, acting through the right people and stakeholders.
 */

import { formatFixed } from "../../domain/format.js";

/** Q9. Which segment is closest to losing money once costs are paid? */
export function ep01Q09(rng) {
  const names = rng.shuffle(["Young drivers", "Mature drivers", "Families", "Prestige cars"]);
  const lrs = rng.shuffle([rng.int(660, 690) / 10, rng.int(560, 600) / 10, rng.int(600, 640) / 10, rng.int(500, 550) / 10]);
  const rows = names.map((name, i) => ({ id: `s${i}`, name, lr: lrs[i] }));
  const worst = rows.reduce((a, b) => (b.lr > a.lr ? b : a));
  return { id: "ep01-q09", concept: "Finding the segment closest to loss", fromEpisode: 1, format: "choice",
    prompt: "Running costs take 30 of every 100 of premium in every segment. Which segment is closest to losing money?",
    picture: { kind: "table", title: "Loss ratios", header: ["Segment", "Loss ratio"], rows: rows.map((r) => [r.name, `${formatFixed(r.lr, 1)}%`]) },
    options: rows.map((r) => ({ id: r.id, text: r.name,
      why: r.id === worst.id ? `Right: ${formatFixed(r.lr, 1)} + 30 = ${formatFixed(r.lr + 30, 1)}, the nearest to 100.` : `Not this one: ${formatFixed(r.lr, 1)} + 30 = ${formatFixed(r.lr + 30, 1)} leaves more room than ${worst.name}.` })),
    answer: worst.id,
    explain: `With the same 30 of running costs everywhere, the highest loss ratio is closest to 100: ${worst.name} at ${formatFixed(worst.lr, 1)} + 30 = ${formatFixed(worst.lr + 30, 1)}.` };
}

/** Q10. Which of these are levers the portfolio manager can pull (through a team)? */
export function ep01Q10(rng) {
  const levers = rng.shuffle([["price", "Prices, through pricing"], ["rules", "Acceptance rules, through underwriting"], ["discounts", "Discounts and product features"], ["reins", "Reinsurance, with the reinsurance team"], ["channels", "Channel and marketing spend"]]).slice(0, 3);
  const not = rng.shuffle([["weather", "The weather this winter"], ["rival", "A rival's prices"], ["repair", "Inflation in repair costs"], ["law", "Court awards for injuries"]]).slice(0, 2);
  return { id: "ep01-q10", concept: "Levers the portfolio manager can pull", fromEpisode: 1, format: "multiSelect",
    prompt: "Which of these are levers you can pull, alone or through another team? Select all that apply.",
    options: rng.shuffle([...levers.map(([id, text]) => ({ id, text, why: "A lever: you can change it, through the team that holds it." })),
      ...not.map(([id, text]) => ({ id, text, why: "Not a lever: it moves the book, but you cannot change it; you can only react to it." }))]),
    answer: levers.map(([id]) => id),
    explain: "A lever is something you can change, usually through the team that holds it: prices, acceptance rules, product and discounts, channels and marketing, claims initiatives, reinsurance. Weather, rivals and inflation move the book, but you can only respond to them." };
}

const ep01Calls = [
  ["Overnight volumes fell sharply with no market news", "it", "a sudden fall is most often a website or rating fault"],
  ["A rival lowered prices for young drivers", "pricing", "a competitor's price move is a question for the team that builds prices"],
  ["A very large injury claim was reported", "claims", "the claims team handles and reserves a large claim first"],
  ["A partner asks for more money per policy sold", "distribution", "payments to firms that sell for you are agreed by distribution"],
];

/** Q11. Who do you call first? */
export function ep01Q11(rng) {
  const [event, team, reason] = rng.pick(ep01Calls);
  const teams = [["it", "Data and IT"], ["pricing", "Pricing"], ["claims", "Claims"], ["distribution", "Distribution"]];
  return { id: "ep01-q11", concept: "Who to call first", fromEpisode: 1, format: "choice",
    prompt: `${event}. Who do you call first?`,
    options: rng.shuffle(teams.map(([id, text]) => ({ id, text, why: id === team ? `Right: ${reason}.` : `Not first: ${reason}.` }))),
    answer: team, explain: `Call ${teams.find(([id]) => id === team)[1]} first: ${reason}. Others may follow, but the first call goes to whoever can act.` };
}

/** Q12. Put the business rhythm in order, most frequent first. */
export function ep01Q12() {
  const items = [["daily", "Check overnight volumes and system errors"], ["weekly", "Hold the trading meeting"], ["monthly", "Review results against plan by segment"], ["quarterly", "Take reserving's latest estimates of final claims costs"], ["annually", "Set next year's plan and limits"]];
  return { id: "ep01-q12", concept: "The business rhythm", fromEpisode: 1, format: "order",
    prompt: "Put these tasks in order, from the most frequent to the least frequent.",
    items: items.map(([id, text]) => ({ id, text })), answer: items.map(([id]) => id),
    explain: "Daily checks for anything broken; the weekly trading meeting; monthly results; quarterly reviews using reserving's new estimates; the yearly plan." };
}

/** Q13. Growth in the thinnest segment. */
export function ep01Q13(rng) {
  const growth = rng.pick([20, 25, 30, 40]);
  return { id: "ep01-q13", concept: "Reading growth against appetite", fromEpisode: 1, format: "choice",
    prompt: `Young drivers, the segment closest to losing money, grew ${growth}% this month while the rest stood still. What is the best first reading?`,
    options: rng.shuffle([
      { id: "check", text: "Not good or bad on its own: check price, appetite and why it grew", why: "Right: growth in the thinnest segment can be a warning sign (a price gap, or risk the book does not want)." },
      { id: "good", text: "Good news: growth is always the aim", why: "Not always: growth outside appetite, or in a segment priced too low, can cost money." },
      { id: "shrink", text: "Bad news: shrink the segment at once", why: "Too fast: you do not yet know why it grew. Diagnose before acting." },
    ]), answer: "check",
    explain: "Good means growing where intended. Fast growth in the segment with the thinnest margin needs a diagnosis first: is the price now lower than rivals', or are riskier customers arriving?" };
}

/** Q14. A price idea: what first? */
export function ep01Q14(rng) {
  return { id: "ep01-q14", concept: "Acting through the right people", fromEpisode: 1, format: "choice",
    prompt: "You think one segment's prices are too high. What is the right first step?",
    options: rng.shuffle([
      { id: "evidence", text: "Take the evidence to pricing and check the change with compliance", why: "Right: pricing owns prices, and compliance checks the change is fair." },
      { id: "system", text: "Change the prices in the system yourself", why: "No: you own the results, not the prices. A change needs pricing's analysis and approval." },
      { id: "email", text: "Email the phone team to offer discounts", why: "No: unapproved discounts bypass pricing and compliance." },
    ]), answer: "evidence",
    explain: "The portfolio manager diagnoses and makes the case; the team that holds the lever analyses and implements it, with compliance and risk checking the change." };
}

/** Q15. Which stakeholder answers this question? */
export function ep01Q15(rng) {
  const asks = [["reserving", "What will this year's claims finally cost, including those not yet reported?"], ["pricing", "What price should a new young driver pay?"], ["compliance", "Is a proposed change fair to customers and within the rules?"], ["finance", "Do the book's figures agree with the company accounts?"]];
  const [answer, question] = rng.pick(asks);
  const names = { reserving: "Reserving", pricing: "Pricing", compliance: "Compliance", finance: "Finance" };
  return { id: "ep01-q15", concept: "Who answers which question", fromEpisode: 1, format: "choice",
    prompt: `Which team answers this: "${question}"`,
    options: rng.shuffle(Object.entries(names).map(([id, text]) => ({ id, text, why: id === answer ? "Right: this is their question." : `Not ${text}: they answer a different question.` }))),
    answer, explain: "Pricing builds prices; reserving estimates final claims costs; compliance checks fairness and rules; finance keeps the accounts and reconciles them." };
}

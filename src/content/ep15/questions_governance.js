/**
 * questions_governance.js — Episode 15 quiz, judgement: what a committee paper contains, which
 * price practice is unfair, the order of governance steps, reading complaints as a signal, and
 * what a committee needs before approving a new pricing model.
 */

/** Q6. What belongs in a committee paper? */
export function ep15Q06(rng) {
  const yes = rng.shuffle([["proposal", "The decision asked for"], ["evidence", "The evidence, with data"], ["impact", "The impact on premium, volume and loss ratio"],
    ["fair", "The fairness checks"], ["signoffs", "Who has signed off"]]).slice(0, 3);
  const no = rng.shuffle([["opinion", "The author's hunch, without data"], ["gossip", "A rumour about a rival's plans"], ["blank", "A promise to find the evidence later"]]).slice(0, 2);
  return { id: "ep15-q06", concept: "What a committee paper contains", fromEpisode: 15, format: "multiSelect",
    prompt: "Which of these belong in a pricing committee paper? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "Belongs: the committee needs it to decide." })),
      ...no.map(([id, text]) => ({ id, text, why: "Does not belong: it is not evidence a committee can rely on." }))]),
    answer: yes.map(([id]) => id),
    explain: "A paper states the proposal, the evidence, the impact, the fairness checks and the sign-offs. Opinion, rumour and promises are not evidence." };
}

/** Q7. Which practice is a fair-pricing problem? */
export function ep15Q07(rng) {
  const bad = rng.pick([
    "Adding a loading to customers who rarely shop around",
    "Raising renewal prices each year for loyal customers with no change in risk",
  ]);
  return { id: "ep15-q07", concept: "Fair pricing", fromEpisode: 15, format: "choice",
    prompt: "Which of these is a fair-pricing problem?",
    options: rng.shuffle([
      { id: "bad", text: bad, why: "Right: the price difference comes from inertia, not from risk or cost." },
      { id: "risk", text: "Charging more for a car that costs more to repair", why: "Fair: the difference follows the expected claims cost." },
      { id: "claims", text: "Charging more after several at-fault claims", why: "Fair: a driving record is a measured risk factor." },
      { id: "rate", text: "Raising all prices when claims inflation rises", why: "Fair if evidenced and applied alike: costs have risen for everyone." },
    ]),
    answer: "bad",
    explain: "Fair pricing allows differences that follow risk and cost. Charging more because customers are loyal, inert or vulnerable is the conduct risk committees exist to stop." };
}

/** Q8. Order the governance steps of a price change. */
export function ep15Q08() {
  const steps = [["design", "Design the change with fairness checks built in"], ["evidence", "Gather the evidence and the impact"],
    ["signoff", "Collect the sign-offs"], ["committee", "Committee decides; minutes record why"], ["implement", "Implement the change"],
    ["monitor", "Monitor renewal checks and complaints"]];
  return { id: "ep15-q08", concept: "Governance steps", fromEpisode: 15, format: "order",
    prompt: "Put the steps of a price change in order.",
    items: steps.map(([id, text]) => ({ id, text })), answer: steps.map(([id]) => id),
    explain: "Fairness is a design input, so it comes first; the evidence and sign-offs go to the committee; its minuted decision is implemented and then monitored." };
}

/** Q9. Read complaints by theme: which is the signal? */
export function ep15Q09(rng) {
  const themes = [["price", "Renewal price"], ["claims", "Claims handling"], ["docs", "Documents"], ["other", "Everything else"]];
  const spike = rng.pick(themes);
  const rows = themes.map(([id, name]) => {
    const before = rng.int(6, 15);
    const now = id === spike[0] ? before * rng.pick([2, 3]) : before + rng.int(-2, 2);
    return { id, name, before, now };
  });
  return { id: "ep15-q09", concept: "Complaints as signals", fromEpisode: 15, format: "choice",
    prompt: "Complaints this month by theme (average of the last six months in brackets). Which theme is the signal to investigate?",
    picture: { kind: "bars", title: "Complaints this month", rows: rows.map((r) => ({ label: r.name, value: r.now, text: `${r.now} (${r.before})`, tone: r.id === "price" ? "claims" : "premium" })) },
    options: rows.map((r) => ({ id: r.id, text: r.name,
      why: r.id === spike[0] ? `Right: ${r.before} → ${r.now} is a jump well beyond the usual month-to-month wobble.` : `Not this one: ${r.before} → ${r.now} is within normal variation.` })),
    answer: spike[0],
    explain: `Compare each theme with its own usual level: ${spike[1]} went from ${rows.find((r) => r.id === spike[0]).before} to ${rows.find((r) => r.id === spike[0]).now}. Read a sample, find the cause, and report it as conduct MI.` };
}

/** Q10. A new pricing model: what must the committee see? */
export function ep15Q10(rng) {
  return { id: "ep15-q10", concept: "Model risk", fromEpisode: 15, format: "choice",
    prompt: "A new pricing model lowers prices for most customers and raises them sharply for a few. Before approving, what does the committee most need that it may not have?",
    options: rng.shuffle([
      { id: "valid", text: "Independent validation, and who the large rises fall on, including vulnerable customers", why: "Right: model risk and customer outcomes both turn on this." },
      { id: "avg", text: "Only the average price change", why: "An average hides the few customers with large rises." },
      { id: "speed", text: "How quickly it can go live", why: "Speed is not evidence that the model is right or fair." },
      { id: "rival", text: "Whether a rival uses a similar model", why: "A rival's model says nothing about whether yours is right." },
    ]),
    answer: "valid",
    explain: "A model change is governed like a price change: validated independently, its effect on customer groups (especially large rises and vulnerable customers) shown, its use limited and monitored, and the decision recorded in the audit trail." };
}

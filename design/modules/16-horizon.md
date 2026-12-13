# Episode 16: What is changing, and the classic failures (The Horizon)

## Purpose
After this episode the learner can place a structural change (electric vehicles, driver assistance,
connected data, usage-based prices, weather, ownership) on the numbers they already manage, diagnose
the ten classic failures from their symptoms and the measured cause, and run a portfolio checklist
on a personal operating rhythm.

## Outcomes
- Name which of frequency, average claim, mix or channel a structural change moves, and say that its size must be measured.
- Price a pay-as-you-drive policy and explain why only the low-mileage half switching lifts the loss ratio.
- Diagnose a rising loss ratio as rate behind claims inflation, mix drift, noise or a prior-year release.
- Show why growth, matching a rival or a per-sale partner fee can lose money, with the arithmetic.
- Spot an unreviewed rule, an aggressive renewal price and a plan built on hope.
- Run the checklist: act where a cause is measured, watch the noise, plan the structural.

## Colour world
Background deep violet (#1D1442), dusk horizon. Plum = structural change; amber = the ticket and you;
teal = measured evidence; ember = symptom or fault; lime-gold = fixed or sound. Course-wide tones for
segments, money, `--tone-plan` and `--tone-noise`.

## Terms introduced
Electric vehicle, telematics, usage-based insurance, pay-as-you-drive, connected car, autonomous
features, climate volatility, operating rhythm, portfolio checklist.

## Scenes (34 pages)
| Scene | Kind | Pages | What moves |
|---|---|---|---|
| ep16-s1 What the new car changes | film | 3 | Four boxes; electric-vehicle pressures on the average claim; driver-assist on frequency |
| ep16-s2 Data from the car | film | 5 | Car drives, data streams; pay-as-you-drive bar; slider; three prices; the low half switches |
| ep16-s3 Weather and ownership | film | 2 | Plan against a storm year; who holds the policy |
| ep16-s4 The repair tickets | film | 2 | Ten cards; the episode that planted each cause |
| ep16-d1 Ticket 1 | decision | 2 | Growth: 500 x 40 = 20,000 on 360,000 capital, 5.6% against 23.4% |
| ep16-d2 Tickets 2 to 5 | decision (drag) | 5 | Rate gap, mix drift, noise band, prior-year release |
| ep16-d3 Ticket 6 | decision | 2 | Matching a rival: margin 40 to -2, total 4,000 to -233 |
| ep16-d4 Ticket 7 | decision | 2 | An unreviewed rule: loss ratio 70.0, 77.0, 84.7 |
| ep16-d5 Ticket 8 | decision | 2 | Partner fee per sale: value 220 against 370 |
| ep16-d6 Ticket 9 | decision | 2 | Renewal gap 645 against 586; cap cost 106,200 (UK, January 2022) |
| ep16-d7 Ticket 10 | decision | 2 | Waterfall: 34,400, volume -1,600, loss ratio -14,350, actual 18,450 |
| ep16-s5 The portfolio checklist | film | 2 | Ten questions ticked; act, watch, plan-ahead lanes |
| ep16-s6 Your operating rhythm | film | 3 | Weekly to yearly rows; where each ticket is caught |

Decisions: "diagnose, then the measured cause plays out". Three options each (a drag of four for
d2); a wrong choice shows a hint from the evidence on screen and asks again.

## Figures
Reused: `scenarios.*` (mix_shift, rate_adequacy, noise, customer_value, plan_vs_actual), `ep02.years`,
`ep03.chart`, `ep05.squeeze`, `ep06.blend`, `ep08.matching` and `ranking`, `ep12.scenarios`,
`ep14.capital`, `ep15` (tenure, complaints, loading, renewal, dated). New in `figures_ep16.py`:
`payd`, `volume`, `rules`, `partner`, `renewal` (all labelled "Illustration" where simulated).

## Quiz plan
Ten own generators: pay-as-you-drive price (numeric), diagnose a ticket (choice, table picture),
return on extra capital (numeric, table picture), signs of a plan on hope (multiSelect), rate gap
(numeric, bars picture), matching line to fix (spotError), noise in sd (numeric), partner value by
retention (table), unreviewed rule (numeric, bars picture), operating rhythm order (order). Five
review questions come from earlier banks.

## Cheat sheet
Six lines: growth against return on capital, rate gap, noise, partner value, pay-as-you-drive, the
checklist. Six terms: electric vehicle, telematics, usage-based insurance, climate volatility,
operating rhythm, portfolio checklist.

## Checks before building
Figures exist; term check clean; no decision depends on something not yet shown; the measured causes
are revealed only here (Ep 5 shows rate and mix effects separately; Ep 6 holds the 61.1% reveal).

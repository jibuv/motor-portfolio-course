# Episode 11: Taking action and testing it (The Lever Room)

## Purpose
The learner can choose the narrowest lever that reaches a diagnosed cause, estimate its impact
on premium, volume, loss ratio and result before pulling it, get it implemented safely (change
control, rating engine, roll-back) and prove its effect with a randomised price test read through
standard errors.

## Outcomes
- Follow the action cycle and write an action plan (owner, date, expected impact, measure).
- Estimate the impact of a rate change: new sales and renewals through elasticity, policies,
  premium, loss ratio and result; name second-order effects.
- Explain change control, test quotes and roll-back; spot an implementation slip from the gap
  between expected and seen.
- Explain why before-and-after misleads and how a control group fixes it.
- Compute the standard error of a gap and apply the rule of about 2 standard errors.
- Choose the lever from a diagnosis (relativity, base rate, underwriting rule or terms).

## Colour world
Background #262B33 (The Lever Room). Amber = the lever you pull (knobs, needles, gap marker);
teal = control group; plum = treated group. Course-wide tones: segments, premium (blue), claims
(red), expense, profit (lime), plan (pale reference ticks).

## Terms introduced
Action plan, impact assessment, second-order effect, change control, rating engine, control
group, price test, A/B test, roll-back (definitions in `sheet.js`, `ep11Glossary`).

## Stated assumptions (shown on screen)
Young drivers stand still without the change: 800 renewals (80% retention) + 200 new sales.
New business elasticity −3 (`scenarios.elasticity`); renewals react a third as strongly (−1).
Leavers have the average loss cost (800); named afterwards as the second-order effect to watch.

## Scenes (34 pages)
| Page | Scene | What moves | Figures (`ep11.*`) |
|---|---|---|---|
| 1.1-1.3 | s1 From seeing to doing | young bar of 100; six-step ring; action-plan card | `ep01.segments[0]` |
| 2.1-2.3 | s2 The lever menu | nine levers; base rate lifts four bars, relativity one; three gauges | tiny_book |
| 3.1-3.7 | s3 Estimating the impact | policy bars shrink; six lines build term by term; second-order tags | `impact` |
| 4.1-4.3 | s4 The lever panel (showpiece) | learner drags the lever −5%..+10%; four gauges respond | `panel` |
| 5.1-5.3 | s5 Change control | engine; request→build→test quotes→go live; version switch | `impact` |
| 6.1-6.2 | d1 Week one (decision) | expected −13.5% vs seen −70.5%; reveal keyed factor 1.50 | `slip` |
| 7.1-7.4 | s6 Before and after | conversion bars; season and rival; quotes split into two groups | `before_after` |
| 8.1-8.4 | s7 Real, or luck? | test bars; standard-error formulas build; gap line with band | `small_test` |
| 9.1-9.3 | d2 Reading the test (decision) | marker inside band; band shrinks at 20,000 quotes | `small_test`, `big_test` |
| 10.1-10.2 | d3 Four points above plan (decision) | gap split young 3.1 / other 0.9; the cycle as tags | `above_plan` |

Decisions: d1 "What do you do first?" (check live quotes and roll back; cut price; wait);
d2 "Roll out on this evidence?" (roll out; not yet; drop); d3 "Which lever first?" (base rate
for all; young-driver rate; cut marketing; four levers at once). Each wrong answer hints and asks again.

## Quiz plan (10 own + 5 review)
q01 numeric new sales through elasticity; q02 table policies after; q03 numeric premium change
(picture: table); q04 numeric loss ratio after a rate change; q05 spotError impact assessment;
q06 order the action cycle; q07 numeric standard error of a gap; q08 choice read a test
(picture: bars); q09 choice lever from a diagnosis (picture: table); q10 multiSelect what spoils
before-and-after.

## Cheat sheet
The cycle; sales after = sales × (1 + rate)^elasticity; rate is not premium; narrowest lever,
one change at a time; standard error and the 2-error rule; change control with roll-back.
Terms: impact assessment, second-order effect, rating engine, control group, price test, roll-back.

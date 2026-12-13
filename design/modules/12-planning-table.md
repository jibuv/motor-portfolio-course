# Episode 12: Planning, forecasting and variance (The Planning Table)

## Purpose
The learner can build a small business plan from its drivers (policy count × average premium,
loss cost × exposure), state and stress its assumptions with scenarios and a sensitivity, keep
the plan fixed while the forecast moves, and explain a variance in parts that add up exactly,
shown as a waterfall chart.

## Outcomes
- Build next year's plan for the Tiny Book from the funnel and the rate-adequacy assumptions.
- Explain why assumptions come from evidence (pricing, reserving) and hopeful cases sit beside.
- Read scenarios (inflation shock, price war, weather year) and the value of one point of inflation.
- Tell a plan, a forecast and a reforecast apart.
- Split a month's variance into volume, price, mix and claims variances that sum exactly.
- Decide to hold the plan, reforecast and act when a variance repeats.

## Colour world
Background #123D3A (The Planning Table). Pale plan tone = the plan; premium blue = actual (solid)
and the forecast (dashed); claims red = adverse variance; profit lime = result. Teal = the table's
ruled backdrop.

## Terms introduced
Business plan, budget, assumption, forecast, reforecast, variance, volume variance, price
variance, mix variance, claims variance, scenario, sensitivity, waterfall chart
(`ep12Glossary` in `sheet.js`).

## Stated assumptions (shown on screen; `figures_ep12.py`)
Exposure = (8,500 + 8,900) ÷ 2 = 8,700; mix unchanged; premium per vehicle-year 605.88 × 1.04
(8% rate earns 4% in year 1); loss cost 366.35 × 1.10; expenses 30%. Scenarios: 15% inflation;
rate held at 0%; a storm adding 150,000. This year's month (`scenarios.plan_vs_actual`): the
3.5 loss-ratio points split 1.0 price, 0.5 mix, 2.0 claims.

## Scenes (29 pages)
| Page | Scene | What moves | Figures (`ep12.*`) |
|---|---|---|---|
| 1.1-1.3 | s1 The plan's building blocks | plan sheet rows; two driver cards; pricing and reserving feed assumptions | – |
| 2.1-2.6 | s2 Next year's plan | seven lines build term by term; this year against next year bars | `plan` |
| 3.1-3.4 | s3 Scenarios and sensitivity | scenario bars; learner drags inflation 6%-16%, result bar responds | `scenarios`, `sensitivity` |
| 4.1-4.2 | d1 A kinder number (decision) | 10% against 6% tags; choice | `sensitivity` |
| 5.1-5.3 | s4 Forecast and reforecast | cumulative plan, actual and dashed reforecast lines; tiles | `year` |
| 6.1-6.3 | s5 The month against plan | plan/actual table; variance column; the two rules | `bridge` |
| 7.1-7.2 | d2 Which explains more? (decision) | choice; the two effects build and sum | `bridge` |
| 8.1-8.4 | s6 The waterfall | bars drop in one by one; sum; claims bar ringed, three months | `bridge`, `year` |
| 9.1-9.2 | d3 Reforecast, or hold? (decision) | evidence tags; plan / reforecast / act | `year` |

Decisions: d1 which inflation goes in the plan (6%; keep 10% and show 6% as a sensitivity; 8%);
d2 which explains more of −15,950 (premium shortfall; loss ratio; half each), predicted before
the reveal; d3 reforecast or hold (rewrite the plan; hold, reforecast and act; change nothing).

## Quiz plan (10 own + 5 review)
q01 numeric exposure; q02 numeric planned claims; q03 numeric planned result (picture: table);
q04 numeric volume variance; q05 numeric loss-ratio effect; q06 table bridge; q07 spotError
waterfall; q08 choice plan versus reforecast; q09 multiSelect assumptions; q10 numeric value of
one point of inflation (picture: bars).

## Cheat sheet
Premium = policy count × average premium; claims = loss cost × exposure with trend; assumptions
from evidence; volume variance; loss-ratio effect split into price, mix, claims; hold the plan,
move the forecast. Terms: business plan, assumption, forecast, variance, sensitivity, waterfall chart.

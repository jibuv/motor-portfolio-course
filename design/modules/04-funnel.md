# Episode 4: Volume: the funnel (The Funnel)

## Purpose
After this episode the learner can follow how many customers the book wins and keeps: they can
read a funnel from quote request to sale, work out conversion, retention and next year's policy
count, see why standing still needs sales equal to the lapses, explain why a small price gap moves
rank position on a comparison site, apply elasticity in words and numbers, and diagnose a fall in
volume as price, market or system.

## Outcomes
- Compute conversion rate (sales ÷ quotes) and say what is, and is not, in the quotes.
- Compute retention and lapse rate, and next year's policies = renewed + new sales, less mid-term cancellations.
- State the sales and conversion needed to stand still (the lapses).
- Read a comparison-site page: rank position, how clicks fall with rank, how rivals' small cuts push you down.
- Apply elasticity: conversion × (1 + price change) to the power −3; know a 1% rise cuts conversion about 3%.
- Diagnose a volume fall with three checks (rank and conversion, all-insurer requests, quotes per request).
- Avoid three traps: chasing volume with price in a segment with no margin, reading a market-wide fall as ours, ignoring mid-term cancellations.

## Colour world
Background deep plum #3A1450. Blue (premium tone) is the funnel and the policies kept; amber is what
is won (sales, your own row, the cut price); ember is what leaks (declines, lapses, rivals' cuts);
lime-gold is margin; teal marks the system check; plum marks renewals returning. Segment tones
are not used for anything but segments.

## Terms introduced
Quote, conversion rate, sales, decline, referral, renewal invitation, retention rate, lapse rate,
mid-term cancellation, price-comparison site, aggregator, rank position, elasticity, seasonality
(all defined in `sheet.js`, `ep04Glossary`).

## Scenes (38 pages, 12 scenes, 4 decisions)
| Scene | Pages (caption gist) | What moves |
|---|---|---|
| s1 Filling the funnel | requests 74,000; declines and referrals leave; 70,000 quotes; 2,100 sales; conversion 3.0%; narrowest step | funnel fills and narrows, leaks arrow out, dots fall, conversion sum builds |
| s2 Renewals | 8,500 invitations; retention 80.0%; lapse 20.0%; mid-term cancellation | 85 blocks of 100 policies, bottom row turns ember, policy-year line |
| s3 Next year's count | renewed + new = 8,900; +4.7%; stand still 1,700 = 2.4%; 3.0% beats 2.4% | bars build, sums replace each other |
| d1 A count that grows | 8,900 reported, 170 cancelled mid-term: true count 8,730, +2.7% | choice, then reveal tile |
| s4 The comparison page | six prices cheapest first; rank 2 and click share; rivals cut 5%, rank 4; gap 22; rank by day | rows slide past you, click bars recolour, rank line draws |
| d2 Back to first place | smallest cut that is first: 1,177, margin 40 → 24 | choice, margin sum builds |
| s5 Elasticity | +1% price → 2.91%; −5% → 3.50%; +5% → 2.59% with (1 ± 0.05)^−3 built term by term | tiles count, bars grow, formulas build |
| s6 Move the price | slider −5%..+5% (conversion, sales, margin); 5% cut: +350 sales, −31,745 margin | slider, live bars, two sums |
| d3 Chasing volume | young-driver 5% cut: 1,140 − 342 − 800 = −2; 40,000 becomes −2,332 | choice, three sums build |
| s7 Two channels | direct 7.0% and 84%; comparison sites 2.33% and 76%; share of sales | bars grow, stack fills |
| s8 The calendar | simulated monthly quotes, March and September peaks; April −20% on March; renewals return | bars grow, drop note, arrows |
| d4 Volumes fell this week | −15%: price, market or system? Evidence tiles; market (85 against 100) | choice, then three check labels |

Decisions give the evidence first, a wrong answer shows a hint and asks again.

## More info plan
On about half the pages: declines and referrals; the conversion denominator; retention arithmetic;
mid-term cancellation; growth sum; stand-still sum; aggregators; simulated click shares; the
negative power step by step (1 ÷ 0.8574 = 1.166; 1 ÷ 1.1576 = 0.864); slider arithmetic;
margin per policy; channels; seasonality; the three checks of a volume fall.

## Quiz plan (15)
Ten own generators (fresh numbers each sitting): Q1 conversion from a funnel (numeric, picture: bars);
Q2 policy count from two channels (numeric, picture: table); Q3 stand still (table); Q4 elasticity in
numbers (numeric); Q5 elasticity in words (choice); Q6 rank after rivals cut (numeric, picture: table);
Q7 the customer's path in order (order); Q8 price, market or system findings (multiSelect);
Q9 a policy count with one wrong line (spotError); Q10 where a cut loses money (choice, picture: table).
Five review questions come from Episodes 1 to 3 through `courseReviewGenerators(4)`.

## Cheat sheet
Six lines: conversion rate; retention and lapse; next year's count; stand still; elasticity;
the three checks when volumes fall. Six terms: conversion rate, retention rate, mid-term
cancellation, rank position, elasticity, seasonality.

## Glossary
See `ep04Glossary` in `src/content/ep04/sheet.js`: all fourteen spine terms.

## Checks before building
Figures come from `tools/bible/figures_ep04.py` (key `ep04`) and the Tiny Book scenarios funnel and
elasticity; rank prices, click shares, monthly quotes, mid-term cancellations and the week are
labelled simulated or illustrative. Term check clean. Nothing in a decision is shown after its answer.

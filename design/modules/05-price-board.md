# Episode 05: Rate monitoring (The Price Board)

## Purpose
The learner can say what rate the book is really getting and whether it keeps pace with
claims: separate rate change from premium change with a price walk, turn a written rate into
earned rate, and judge rate adequacy against claims inflation.

## Outcomes
- Walk average premium from last year to this year as rate × mix × risk change, multiplying.
- Explain why a rate written evenly from 1 January earns half in year 1 and all in year 2.
- Compute next year's loss ratio from claims inflation and earned rate, and the adequacy gap.
- Judge "premium is up 14%" correctly: earned rate against claims inflation, not average premium.
- Read a spread of renewal price changes; name the UK's 2022 renewal rule (dated example).
- Find a missed segment from intended against achieved rate.

## Colour world
Background #4A1426 (a departure board at night). Amber = the board's lettering and the rate;
premium blue = premium and earned rate; claims red = claims; expense = running costs and the
risk-change step; profit lime = the margin; young-driver tone = the mix step.

## Terms introduced
Rate change, premium change, like-for-like, price walk, risk change, written rate, earned
rate, earning-through, rate adequacy, margin squeeze, renewal price change (sheet.js glossary).

## Scenes (31 pages)
| Scene | Kind | Pages | What moves | Figures (bible keys) |
|---|---|---|---|---|
| ep05-s1 April on the Price Board | film | 3 | board flips 605.88 → 690.00, +13.88%; like-for-like card 1,200 → 1,296; four chips feed premium change | ep05.walk, ep05.like_for_like |
| ep05-s2 The price walk | film | 4 | bars grow step by step (mix, risk change, rate) beside a factor ledger | ep05.walk, scenarios.mix_shift (policies and premium only) |
| ep05-d1 Add or multiply? | decision | 3 | choose; 1.05448 × 1.08 = 1.13884 builds; report lines | ep05.walk |
| ep05-s3 Written and earned | film | 3 | written-rate line; twelve policy bars; year-1 parts light up | ep05.earned |
| ep05-d2 What has been earned? | decision | 3 | choose; earned-rate line climbs to 8%; year-1 average 4% | ep05.earned |
| ep05-s4 Two lines (showpiece) | film | 5 | claims and premium lines draw; claims + costs line; margin band shrinks 9.5 → 6.2 → 2.4; loss-ratio tiles; gap 1.10 ÷ 1.08 | ep05.squeeze, scenarios.rate_adequacy |
| ep05-s5 Slide the rate | film | 2 | slider: rate taken moves the year-2 loss ratio; 21% holds it | ep05.slider |
| ep05-d3 Premium is up 14% | decision | 3 | choose; loss ratio flips 60.5 → 64.0 → 67.8; earned rate against inflation bars | ep05.walk, ep05.earned, scenarios.rate_adequacy |
| ep05-s6 Renewals, one by one | film | 3 | renewal-change histogram; notes; UK 2022 rule caps the renewal bar | ep05.renewals |
| ep05-d4 The missing rate | decision | 2 | choose the missed segment; young drivers highlighted | ep05.check |

Rule 5: the rate-adequacy scenes start from the Tiny Book's 60.5%; the price walk uses the book
after the mix shift, shown only through average premium (no mix-shift loss ratio).

Decisions (each hint explains, then asks again): add or multiply (hint: chained percentages
multiply); earned rate in year 1 (hint: look at the lit parts); adequacy (hint: mix brings its
own claims; compare earned rate with inflation); the missed segment (hint computes the achieved
rate for the segment chosen).

## More info plan
On 16 of 31 pages: average premium arithmetic, like-for-like, the three non-rate movers, why the
walk multiplies, mix and risk change, the add-versus-multiply arithmetic, written and earned
rate, earning-through, claims inflation compounding, the margin subtraction, loss ratios,
adequacy, the slider arithmetic, renewal spread, the UK 2022 rule, the achieved-rate weighting.

## Quiz plan (10 own + 5 review)
q01 numeric price walk; q02 spotError walk; q03 table earned rate by year; q04 numeric year-1
loss ratio (picture: table); q05 numeric adequacy gap; q06 choice adequacy judgement (picture:
table); q07 order earning-through; q08 multiSelect not-rate movers; q09 numeric achieved rate
(picture: bars); q10 choice renewal price under the UK 2022 rule (picture: table).

## Cheat sheet
Price walk; multiply never add; earned rate lags; next loss ratio; adequacy gap; check intended
against achieved. Terms: rate change, premium change, price walk, earned rate, rate adequacy,
margin squeeze.

## Checks before building
Figures in figures_ep05.py with reconcile tests; term order clean; the mix-shift loss ratio is
not shown (Episode 6's reveal).

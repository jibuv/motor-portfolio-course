# Episode 7: Claims trends from the portfolio view (The Claims Floor)

## Purpose
After this episode the learner can read the Tiny Book's claims by cover, split a trend into frequency and severity, say how much one cover's trend moves the book's loss ratio (by its share of claims), tell a steady inflation drift from a mix shift, a large claim or a weather event, match a claims problem to a claims lever, and hand a trend to pricing and reserving.

## Outcomes
- Compute the average claim (severity) of a cover from its claims paid and claim count.
- Build a loss cost trend from a frequency trend and a severity trend, and add covers' contributions (share x trend) into the book's claims trend.
- Move the book's loss ratio for a severity trend on one cover: share of claims x trend, then loss ratio x (1 + change).
- Diagnose a jump in average claim as claims inflation, a mix of vehicles or a few large claims; diagnose a spike as a weather event or a trend.
- Name the claims inflation drivers and the cover each pushes on, and match problems to levers (cycle time, repair network, recovery, total-loss decision).
- Explain what claims owes pricing (the trend, and the rate that holds the loss ratio) and reserving (the ultimate loss ratio).

## Colour world
Background deep brown (#33241A). The five covers take the world's accents: accidental damage teal, third-party property damage amber, third-party bodily injury ember, theft plum, windscreen lime-gold (set as `--tone-cv0..4` on each scene). Claims money stays `--tone-claims`; the book's loss ratio and reference lines `--tone-plan`; profit green marks "without the large claim" and "rate holds it".

## Terms introduced
Accidental damage, third-party property damage, third-party bodily injury, theft, windscreen, ADAS, total loss, cycle time, repair network, recovery, large-loss watch-list, weather event, claims inflation drivers.

## Scenes (38 pages)
| Scene | Title | Pages | What moves |
|---|---|---|---|
| ep07-s1 | The bar of claims | 3 | claims bar grows (total, count, average claim), splits into five covers |
| ep07-s2 | Five covers, five stories | 5 | each cover in turn: claims, count, average claim, claims per 100 policies, drivers |
| ep07-s3 | Each cover has its own trend | 4 | trend lines draw under the bar; frequency, severity, loss cost; contributions add to +5.6% |
| ep07-s4 | Slide one cover (slider) | 3 | bodily-injury severity trend 0-20% moves claims and the loss ratio; the same 10% on every cover |
| ep07-s5 | What drives claims inflation | 4 | arrows from drivers to the covers they push on; vehicle mix is not inflation |
| ep07-s6 | Large losses and weather | 4 | one large claim in a strip; large claim against trend; a month of daily claims with a storm day |
| ep07-d1 | Severity jumped this quarter (decision) | 3 | choose inflation, mix or large claims; reveal removes the large claim: 3,700, +2.8% |
| ep07-d2 | A spike in claims (decision) | 3 | trend, weather event or counting change; storm days 41 + 14 + 6 of 125 |
| ep07-s7 | Working the claim | 4 | journey of a claim, cycle time, levers; a repair-network lever sized on the book (60.5% to 60.0%) |
| ep07-d3 | Which lever? (decision, drag) | 2 | match four problems to four levers |
| ep07-s8 | Pricing and reserving | 3 | book trend to two teams; rate that holds the loss ratio; ultimate loss ratio 61.7% to 62.0% |

Decisions: d1 (inflation, mix or large claims: evidence on screen is segment shares unchanged and one tower among 212 claims; hints say why the other two fail), d2 (trend, weather event, counting: a hail warning, a fast fade, counting unchanged), d3 (drag four problems to four levers).

## More info plan
On 24 of the 38 pages: severity and frequency arithmetic (s1), cover drivers (s2), contributions and the share rule (s3, s4), what each driver does and mix against inflation (s5), the large claim against the trend with its arithmetic and the weather month (s6), the reveal arithmetic of d1 and d2, levers and their sizing (s7), pricing and reserving arithmetic (s8).

## Quiz plan (15)
Ten own generators with fresh numbers each sitting: q01 numeric average claim by cover (table picture); q02 numeric book effect of a cover's trend; q03 choice inflation, mix or large claims (table picture); q04 multiSelect inflation drivers; q05 order covers by contribution; q06 table of contributions; q07 spotError in a share-times-trend working; q08 choice weather event or trend (bars picture); q09 choice problem to lever; q10 numeric one large claim against the book. Five review questions come from earlier episodes through the course picks.

## Cheat sheet
Six lines: average claim; loss cost trend; a cover moves the book by share x trend; one large claim is not a trend; severity jumped (remove large claims, compare like with like); tell pricing and reserving. Six terms: third-party bodily injury, total loss, cycle time, repair network, large-loss watch-list, weather event.

## Glossary
Every term above, defined in `src/content/ep07/sheet.js`.

## Checks before building
All figures are in `bibleFigures.ep07` (tools/bible/figures_ep07.py, reconciled by tests/unit/tools/bible/test_figures_ep07.py); the term check is clean; the simulated trends and the quarter and month used by the decisions are labelled simulated; real-world claims are market-neutral and carry no statistics.

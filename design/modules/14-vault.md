# Episode 14: Reinsurance, capital and risk appetite (The Vault)

## Purpose
The learner can work out what reinsurance pays and costs, read a book's results gross and net,
explain why the book consumes capital and what return on capital measures, and test a proposal
(growth, or a higher retention) against a risk appetite statement, looking at the bad year as well
as the average one.

## Outcomes
- Compute a layer's recovery and the net cost of a claim, including the part above the top layer.
- Take a quota share from gross to net (premium, claims, costs, result).
- State the net cost of excess-of-loss cover (price − expected recoveries) and why segments carry it.
- Compute capital from a stated rule and return on capital; explain why volatile growth lowers it.
- Read concentration and accumulation against limits; tell per-claim from per-event cover.
- Judge a retention change on the average year and the bad year against appetite.

## Colour world
Background #1E2A38. Amber = what you, the insurer, keep; teal = what the reinsurer pays; plum =
capital; ember = a limit breached (and the layer's price); lime = within a limit. Money tones as
course-wide (premium blue, claims red, expense, profit lime-green).

## Terms introduced
Excess of loss, retention (reinsurance), layer, quota share, periodic payment order, gross-to-net,
capital, return on capital, risk appetite statement, concentration, accumulation (see sheet.js).

## Scenes (33 pages)
| Scene | Pages | What moves | Figures |
|---|---|---|---|
| ep14-s1 The Vault | 4 | vault door opens; 2.5m claim counts up; 31 payment columns of a periodic payment order; claim bar vs the year's result | scenarios.reinsurance, ep14.ppo, tiny_book.book |
| ep14-s2 Layers of protection (showpiece) | 5 | retention and layer bands; the claim falls in and is painted slice by slice; a second layer catches the rest | scenarios.reinsurance, ep14.tower |
| ep14-d1 Two more claims (decision) | 2 | 1.4m and 0.6m claims in two towers; reveal paints slices | ep14.claims |
| ep14-s3 Quota share: gross to net | 4 | ceded slices slide to the reinsurer row by row; net formula builds | ep14.quota_share |
| ep14-s4 What protection costs | 3 | waterfall gross result → price → expected recoveries → net | ep14.xl_cost |
| ep14-s5 Capital | 4 | premium and capital columns grow; return on capital fractions build; young drivers grow | ep14.capital |
| ep14-s6 The risk appetite statement | 4 | limit lamps; 85 dots, 20 in one region; hail; event cover bar | ep14.hail |
| ep14-d2 Growth in the hail region (decision) | 2 | lamps turn red with the arithmetic | ep14.hail.grown |
| ep14-d3 Raise the retention? (decision) | 3 | average-year line; the claim falls into both towers | ep14.retention_offer |
| ep14-s7 The renewal | 2 | five cards fly into the reinsurers' folder; three rules | — |

Decisions: d1 total recovery (hints on limit, retention, small claims); d2 within appetite? (hints:
premium is not the test; the per-claim layer never sees hail); d3 how to judge the offer (hints: the
saving partly returns as kept claims; buying too low pays the reinsurer a margin).

## Quiz plan (10 own + 5 review)
q01 numeric layer recovery; q02 numeric net cost above the layer (picture table); q03 table of
recoveries; q04 numeric quota-share net result; q05 numeric return on capital (picture table);
q06 choice per-claim vs per-event; q07 multiSelect breached limits (picture table); q08 order
structures by net cost; q09 spotError gross-to-net; q10 choice judgement on a higher retention.

## Cheat sheet
Recovery formula; above the top layer comes back; quota share shares profit; net cost of cover;
return on capital; test the bad year. Terms: excess of loss, retention, quota share, capital, risk
appetite statement, accumulation.

## Assumptions (stated on screen as illustrations)
Second layer 3m xs 2m; periodic payment order 1m + 50,000 × 30 years; quota share 30% with 30%
commission; layer price 2% of premium, expected recoveries 60,000; capital 60 per 100 of premium
for young drivers, 35 otherwise; region 2,000 policies, hail damages 10% at 2,500, event cover
250,000 xs 250,000; limits: one claim 1.5m net, region 25%, one event 300,000 net; offer 0.5m xs
1.5m at 63,000 with expected recoveries 30,000.

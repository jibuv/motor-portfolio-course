# Episode 13: Customer value and retention (The Customer Lounge)

## Purpose
The learner can value a customer over several years (margin, expected years from retention, cost
to win), read a cohort table, compare channels on value rather than the cost of the sale, judge an
add-on for value to customers as well as income, and explain why a new-business discount that
relies on a later price rise fails where renewal prices are capped.

## Outcomes
- Derive expected years as 1 ÷ (1 − r) from the series 1 + r + r² + … (S − rS = 1).
- Compute customer lifetime value = margin ÷ (1 − retention) − cost to win (370 at 80%, 520 at 85%).
- Read a cohort over its tenure (2,100 joiners, 688 left after six years; 68% of value banked).
- Compare the two channels' customer values (473 direct, 320 comparison sites).
- Treat claims service and tenure as retention drivers; weigh retention against cheaper winning.
- Judge an add-on with a high contribution and a low share paid back; refuse the "price up later" plan.

## Colour world
Background #4B1C3F. Blue = customers (dots, stream); ember outlines = customers who left; lime =
margin and value; plum = the cost of winning; amber = renewal doors and focus; pale = the plan.

## Terms introduced
Customer lifetime value, cohort, tenure, add-on, ancillary income, fair value, renewal discount
(`ep13Glossary` in `sheet.js`).

## Stated assumptions (shown on screen; `figures_ep13.py`)
Margin 90 a year, level; first year certain, later years with probability r; cohort customers
rounded year by year; both channels earn the same margin and pay their own cost per sale;
add-on figures (price, take-up, paid out, costs) are simulated illustrations; the discount is 10%.
The dated example: the UK's 2022 pricing practices rule that a renewal price may not exceed the
equivalent new-business price.

## Scenes (35 pages)
| Page | Scene | What moves | Figures (`ep13.*`) |
|---|---|---|---|
| 1.1-1.4 | s1 Renewal doors (showpiece) | premium splits 310 / 100 / 90; 80 to win; 100 customers walk through six doors, 20% leaving each; value banks | `customer_value`, `doors` |
| 2.1-2.4 | s2 Expected years | year bars 1, 0.80, 0.64…; running total line to 5; S − rS = 1; tiles 5.00 and 6.67 | `series` |
| 3.1-3.4 | s3 Customer lifetime value | formula builds; retention slider 70%-90% moves tiles and bar; 80% vs 85% | `retention_rows` |
| 4.1-4.4 | s4 A cohort over time | 2,100 joiners, six rows, margin, margin so far, net of 168,000 | `cohort` |
| 5.1-5.4 | s5 What keeps customers | four driver cards; channel years; values; 35 saved, 153 lost | `channels` |
| 6.1-6.2 | d1 Service or cheaper winning? (decision) | choice; retention 520 against cheaper winning 380 | `service` |
| 7.1-7.4 | s6 Add-ons | add-on rows; price split three ways; ancillary income; value 405 | `addons` |
| 8.1-8.2 | s7 Fair value | paid-back bars; earning per sale, key cover ringed | `addons` |
| 9.1-9.2 | d2 Earns well, pays back little (decision) | choice; three fixes | `addons` |
| 10.1-10.3 | s8 Discounts and the renewal rule | margin 90 to 40; UK 2022 cap; renewal discount dead weight 4,000 | `pricing` |
| 11.1-11.2 | d3 Win cheap, price up later? (decision) | choice; value bars 370, 320, 120 | `pricing` |

Decisions: d1 service fix against cheaper winning (retention); d2 key cover (review it); d3
discount to win and price up later (no: price consistently, discount only if it pays).

## Quiz plan (10 own + 5 review)
q01 numeric expected years; q02 numeric lifetime value (picture: table); q03 order customers by
value; q04 table cohort; q05 choice add-on fair value (picture: table); q06 multiSelect retention
drivers; q07 numeric channel value gap (picture: table); q08 spotError lifetime-value sum; q09
numeric add-on contribution (picture: table); q10 choice discount then price up (picture: table).

## Cheat sheet
Margin; expected years; customer lifetime value; cohort; compare channels on value; fair value
with the UK 2022 renewal rule. Terms: customer lifetime value, cohort, tenure, add-on, fair value,
renewal discount.

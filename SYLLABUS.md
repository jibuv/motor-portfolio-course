# Syllabus: Motor Insurance Portfolio Management

A visual, self-study course on running a motor insurance portfolio day to day: watching it,
understanding what moves it, deciding what to do, getting it done, and proving it worked.

**Position in the curriculum.** Learners have already taken the **pricing** and **reserving**
courses. This course uses their language from the first page (loss cost, frequency, severity,
relativities, rate change, GLM, ELR, IBNR, ultimate loss ratio, development, A vs E) and does not
re-teach how to build a price or a reserve. It teaches how a portfolio manager **uses** both,
together with everything else that drives the result: volume, mix, competition, claims trends,
distribution, underwriting, reinsurance, plans, conduct rules and governance.

---

## 1. The course in one page

**Goal.** By the end, the learner can own a motor book's results: read its numbers every day,
week, month and quarter; explain every movement as volume, price, mix or claims; spot problems
early and tell signal from noise; choose the right lever; get the change implemented with
pricing, underwriting, claims and distribution; measure the impact; and report to management
and committees with confidence.

**Audience.** Analysts and actuaries moving into portfolio, product or trading roles; pricing and
reserving practitioners who want the commercial view; underwriting and product staff in motor.

**Prerequisites.** The pricing and reserving courses (or equivalent experience). Spreadsheet and
basic Python familiarity from those courses; the Python used here is light (pandas, matplotlib).

**What the learner will be able to do.**
1. Describe the portfolio manager's role, decisions and working rhythm, and who they work with.
2. Build and read a motor P&L and a full KPI set, on written, earned, accident-year and
   calendar-year bases.
3. Design a management-information (MI) pack and dashboards with clear definitions and triggers.
4. Manage the volume funnel: quotes, conversion, new business, retention, lapses, policy count.
5. Monitor rate: rate change versus premium change, written versus earned, rate adequacy against
   claims inflation.
6. Decompose any movement into price, volume and mix; find the profitable and unprofitable cells.
7. Read claims trends by cover and cause from a portfolio view, and translate them into action.
8. Track the market and competitors, especially on price-comparison sites.
9. Set and police underwriting appetite, rules and fraud controls.
10. Manage distribution channels and partners and their economics.
11. Choose, implement and measure portfolio actions; run controlled tests.
12. Build a plan, reforecast it, and explain variances.
13. Use customer economics (lifetime value, cohort results, add-ons) within fair-value rules.
14. Understand the reinsurance, capital and risk-appetite constraints on the book.
15. Meet conduct, pricing and product-governance rules, and run committees and sign-offs.
16. Anticipate structural change (vehicles, technology, climate) and avoid the classic failures.

**Format.** Sixteen episodes of short animated scenes with captions, each moving at the learner's
pace (one page at a time, page numbers always shown). Scenes stop at decision points where the
learner diagnoses a movement or chooses an action, and the consequence plays out. Every page whose
caption cannot carry the idea in full has a **More info note** with the complete explanation and
the arithmetic. Each episode ends with a 15-question quiz (about a third from earlier episodes,
pass mark 80%, fresh numbers every attempt) and a one-page cheat sheet. Each episode has an
optional Python notebook.

---

## 2. Teaching approach

- **The job, not the theory.** Every episode is anchored in a recurring task ("Monday trading
  call", "month-end MI", "quarterly reforecast") and ends with what the manager actually does.
- **Diagnose before you act.** Most decision points show a symptom (a falling conversion rate, a
  rising loss ratio) and ask for the most likely cause and the right next question, before any action.
- **Numbers that add up.** Every movement is decomposed until the parts sum to the whole
  (price + volume + mix; rate + mix = average premium change). Figures come from scripts and are
  checked; none is typed by hand.
- **Signal versus noise.** Small monthly samples are noisy; the course returns repeatedly to
  "is this real?" using simple statistics (Poisson noise, control limits, credibility from the
  pricing course).
- **Jurisdiction-neutral core, dated examples.** The core is market-neutral. Regulatory and market
  examples (for instance the UK's 2022 ban on renewal price walking, the EU's 2012 gender ruling,
  bodily-injury reforms) are labelled with their market and date, and are reviewed periodically.
- **Terms in order.** Pricing and reserving terms are used freely; every new term is introduced
  in the episode listed in the concept spine (section 14), and checked mechanically.

---

## 3. Tools

- Python 3.11+ in Jupyter with `pandas`, `numpy`, `matplotlib` (as in the sister courses).
- Optional notebook per episode: rebuild the episode's figures, then apply them to a larger
  dataset, ending with an automatically checked exercise.
- A reusable "portfolio toolkit" the learner builds through the course: KPI functions, a
  price-volume-mix decomposition, control charts, a plan/forecast model, a retention-value model.

---

## 4. The running example: the Tiny Book

One small motor portfolio, used in every episode, small enough to reason about by hand.
One year of trading; amounts in currency units; expense and commission ratio 30% of premium.

| Segment | Policies in force | Average premium | Claim frequency | Average claim cost | Loss cost per policy | Loss ratio | Combined ratio |
|---|---|---|---|---|---|---|---|
| Young drivers | 1,000 | 1,200 | 0.20 | 4,000 | 800 | 66.7% | 96.7% |
| Mature drivers | 4,000 | 450 | 0.08 | 3,200 | 256 | 56.9% | 86.9% |
| Families | 3,000 | 550 | 0.10 | 3,400 | 340 | 61.8% | 91.8% |
| Prestige cars | 500 | 1,000 | 0.09 | 6,000 | 540 | 54.0% | 84.0% |
| **Book** | **8,500** | **605.88** | **0.1018** | | | **60.5%** | **90.5%** |

Gross written premium 5,150,000; expected claims 3,114,000. Two channels (direct and
price-comparison sites) and a quote and renewal funnel are added in episode 4.

**Headline figures used in the course (all reproduced by script):**

| Situation | Result |
|---|---|
| Young drivers grow 50%, no rate change | premium 5,750,000; loss ratio 60.5% → **61.1%**; average premium 605.88 → 638.89 (+5.45%) with no rate taken |
| Next year: +8% rate plus that mix shift | average premium **+13.88%** = (1.08 × 1.05448) − 1: rate 8% is not premium change |
| +8% rate written evenly from 1 January on annual policies | earned rate change **+4% in year 1**, +8% in year 2 |
| 10% claims inflation against 8% rate | loss ratio 60.5% → **64.0%** in year 1 (× 1.10 ÷ 1.04) → **67.8%** in year 2 with no further rate (60.5% × 1.10² ÷ 1.08) |
| Volume funnel | conversion 2,100 ÷ 70,000 = **3.0%**; retention 6,800 ÷ 8,500 = **80%**; policies next year 8,900 (**+4.7%**); standing still needs 1,700 sales (2.4% conversion) |
| Price sensitivity (illustrative elasticity −3) | price −5% → conversion 3.00% → **3.50%**; +5% → **2.59%** |
| Customer value | margin 500 × (1 − 0.62 − 0.20) = 90 a year; value ≈ 90 ÷ (1 − 0.80) − 80 acquisition = **370**; at 85% retention **520** |
| Month versus plan | premium −20,000 (−4.7%); loss ratio +3.5 points; underwriting result 34,400 planned, **18,450** actual |
| Noise | young drivers: 16.67 expected claims a month, Poisson standard deviation 4.08; a month of 25 claims is only 2 standard deviations high |
| Reinsurance | excess of loss 1m xs 1m on a 2.5m bodily-injury claim: recovery **1.0m**, net **1.5m** |

---

## 5. Data for the labs

- **The Tiny Book** (above), extended to monthly data for two years by script.
- **Real claims data for trend work:** the public French motor third-party liability datasets
  (`freMTPL2freq`, `freMTPL2sev`), used in the pricing course, here viewed as a portfolio
  (segment results, mix, frequency and severity trends).
- **Simulated trading data** (quotes, prices, competitor price index, sales, renewal invitations,
  lapses), generated by a documented script because real conversion and retention data is not
  public. Every simulated chart says "simulated".
- **Published market statistics** (for example industry combined ratios, claims inflation
  indices, repair-cost indices) as dated illustrations, with sources.

---

## 6. The story and the map

**A year in the life of the Tiny Book's portfolio manager.** The course follows one manager
through one trading year, from the Monday-morning trading call through month-ends, a quarterly
reforecast, a claims-inflation shock, a competitor's price cut, a rate change, a partner
negotiation, the reinsurance renewal and next year's plan. The home screen is a calendar map
of that year; each station is a place on the trading floor:

1. **The Desk** (the role) · 2. **The Ledger** (P&L and KPIs) · 3. **The Control Room** (MI and
dashboards) · 4. **The Funnel** (volume) · 5. **The Price Board** (rate monitoring) ·
6. **The Mixing Room** (mix and segmentation) · 7. **The Claims Floor** (claims trends) ·
8. **The Window** (market and competitors) · 9. **The Gate** (underwriting and fraud) ·
10. **The Partners' Room** (distribution) · 11. **The Lever Room** (actions and tests) ·
12. **The Planning Table** (plans and forecasts) · 13. **The Customer Lounge** (customer value) ·
14. **The Vault** (reinsurance, capital, risk appetite) · 15. **The Committee Room** (conduct and
governance) · 16. **The Horizon** (what is changing, and the classic failures).

---

## 7. The rhythm of the job (taught across the episodes; summarised on one sheet)

| Cadence | What the portfolio manager does |
|---|---|
| **Daily** | Quote volumes, conversion and sales by channel; price-comparison-site rank and competitor moves; system or rating errors; large and unusual claim notifications; fraud alerts; any live price test. |
| **Weekly** | Trading meeting: volumes against plan, mix of new business, renewal performance, rate change implemented versus intended, competitor price index, actions agreed and owners; check the effects of last week's changes. |
| **Monthly** | MI pack: written and earned premium, policy count, retention, loss ratios by accident year and segment, frequency and severity by cover, large losses, expenses, results versus plan; claims-trend review with the claims team; root-cause notes and actions. |
| **Quarterly** | Reserving review output (ultimate loss ratios, prior-year development) and its effect on the book; reforecast; pricing review and rate plan; partner reviews; risk and conduct reporting; committee papers. |
| **Annually** | Business plan and budget; reinsurance renewal; product and fair-value review; underwriting appetite review; capital and risk-appetite limits; strategy for the year ahead. |

---

## 8. The episodes

Each episode lists: purpose · topics · the numbers · Python (optional) · showpiece and decisions ·
quiz focus · traps · terms introduced.

### Episode 1. The portfolio manager's job (The Desk)

**Purpose.** Understand what a motor portfolio manager owns, decides and does.

**Topics.**
- Ownership of the book's results: profit, growth, fair treatment of customers, risk within
  appetite.
- The levers the manager controls or influences: price (through the pricing team), underwriting
  rules, product features, discounts and add-ons, distribution and marketing, claims initiatives
  (with claims), reinsurance (with reinsurance).
- The people around the book: pricing, reserving, underwriting, claims, finance, distribution and
  partners, marketing, data and IT, compliance, risk, reinsurance, senior management.
- The working rhythm (section 7) and the yearly cycle.
- What "good" looks like: profitable, growing where intended, fair to customers, no surprises.

**The numbers.** The Tiny Book at a glance: four segments, 8,500 policies, 5.15m premium, loss
ratio 60.5%; running costs take another 30% of premium, leaving 9.5 of every 100 (the
ratio that measures this is named in episode 2); which segment earns most and which is closest to
loss-making.

**Python.** Load the Tiny Book; one summary table.

**Showpiece and decisions.** A day on the desk in fast-forward: the morning volumes, a competitor
alert, a large claim, a partner email. Decision: "Who do you call first about each?"

**Quiz focus.** Ownership and levers; who to involve for each kind of issue.

**Traps.** Treating the role as reporting only; acting on price without pricing, reserving or
compliance involved.

**Terms.** Portfolio manager, book, segment, channel, levers, trading, stakeholders, business
rhythm, appetite.

### Episode 2. The motor P&L and its KPIs (The Ledger)

**Purpose.** Read the book's results on every basis and know exactly what each number means.

**Topics.**
- Gross written premium (GWP), earned premium, unearned premium; policy count (policies in
  force, PIF) and vehicle-years.
- Incurred claims = paid + case reserves + IBNR (from reserving); attritional, large and
  catastrophe claims; claims handling costs.
- Loss ratio, expense ratio, commission (what distributors are paid) and the commission ratio,
  combined ratio; underwriting result; the role of
  investment income and reinsurance.
- **Accident-year versus calendar-year** views; prior-year development and why calendar-year
  results can surprise.
- **Gross versus net** of reinsurance.
- Per-policy economics: average premium, frequency, average claim cost, loss cost.
- **Mix** in one line: the book's result is a weighted average of its segments, so it moves when
  the shares of segments move (episode 6 takes this apart in depth).

**The numbers.** Tiny Book: loss ratio 3,114,000 ÷ 5,150,000 = 60.5%; combined ratio 90.5%;
segment combined ratios 96.7%, 86.9%, 91.8%, 84.0%; a calendar-year result moved by prior-year
reserve releases.

**Python.** KPI functions (`loss_ratio`, `combined_ratio`) with clear definitions; segment tables.

**Showpiece and decisions.** The premium "conveyor belt" from written to earned; claims stacking
by type. Decision: "This year's calendar result improved: is the business better?"

**Quiz focus.** Computing ratios; written versus earned; accident versus calendar year; gross
versus net.

**Traps.** Comparing written premium with earned claims; reading reserve releases as
underwriting improvement; ratios on different bases in one table.

**Terms.** Gross written premium, earned premium, unearned premium, policies in force,
vehicle-year, attritional claims, large claims, catastrophe claims, expense ratio, commission,
commission ratio, combined ratio, underwriting result, accident-year view, calendar-year view, prior-year
development, gross, net, mix.

### Episode 3. Management information and dashboards (The Control Room)

**Purpose.** Build the numbers the manager watches, so problems surface early and reliably.

**Topics.**
- The MI pack: purpose, audience, a single source of truth, definitions written down.
- Hierarchies and cuts: product, cover, channel, partner, segment, region, new versus renewal,
  accident period.
- Leading versus lagging indicators (the flow of new customers leads; loss ratios lag).
- **Triggers and tolerances:** thresholds that prompt action; red-amber-green status.
- **Control charts:** expected value with ±2 and ±3 standard-deviation limits; Poisson noise for
  claim counts; small-sample caution.
- Data quality: reconciliations to finance, late data, restated periods.

**The numbers.** Young drivers expect 16.67 claims a month (standard deviation √16.67 = 4.08):
a month of 25 is only 2 standard deviations above; it needs confirmation before action.

**Python.** A monthly dashboard notebook; control-chart function; reconciliation check.

**Showpiece and decisions.** A dashboard whose tiles turn amber and red; the noise band around a
monthly line. Decision: "Act now, watch another month, or investigate data?"

**Quiz focus.** Choosing indicators; control limits; signal versus noise.

**Traps.** Too many KPIs and no triggers; definitions that differ between teams; reacting to
noise; ignoring late or restated data.

**Terms.** MI pack, dashboard, cut, leading indicator, lagging indicator, trigger, tolerance,
RAG status, control chart, control limit, reconciliation.

### Episode 4. Volume: the funnel (The Funnel)

**Purpose.** Understand and manage how many customers the book wins and keeps.

**Topics.**
- The new-business funnel: quote requests → quotes offered → conversion → sales; declines and
  referrals.
- Renewals: invitations, renewal price changes, retention, lapses, mid-term cancellations.
- Policy count arithmetic: next year = renewed + new − cancelled.
- **Price-comparison sites (aggregators):** rank position, share of quotes, "top-5" visibility,
  click-to-buy; how small price differences move volume.
- Channels: direct (web, phone), aggregators, brokers, partners (episode 10).
- Seasonality (new-car registration months, renewal peaks).

**The numbers.** Conversion 2,100 ÷ 70,000 = 3.0%; retention 6,800 ÷ 8,500 = 80%; next year
8,900 policies (+4.7%); standing still needs 1,700 sales. Illustrative elasticity −3: price −5%
lifts conversion to 3.50%, +5% cuts it to 2.59%.

**Python.** Funnel and policy-count projection; conversion by channel and rank.

**Showpiece and decisions.** A funnel filling and leaking; rank position sliding on a comparison
site. Decision: "Volumes fell 15% this week: price, market or system?"

**Quiz focus.** Funnel arithmetic; retention and policy count; elasticity in words and numbers.

**Traps.** Chasing volume with price cuts in unprofitable segments; reading a market-wide fall as
your own problem; ignoring mid-term cancellations.

**Terms.** Quote, conversion rate, sales, decline, referral, renewal invitation, retention rate,
lapse rate, mid-term cancellation, price-comparison site, aggregator, rank position, elasticity,
seasonality.

### Episode 5. Rate monitoring (The Price Board)

**Purpose.** Know what rate the book is really getting, and whether it keeps pace with claims.

**Topics.**
- **Rate change versus premium change:** a rate change is like-for-like; average premium also
  moves with mix, risk change (vehicles, cover, excess) and exposure.
- The **price walk:** average premium change = rate × mix × risk change.
- **Written versus earned** rate: how a rate change earns through over the policy term.
- **Rate adequacy:** earned rate against claims inflation (loss-cost trend from pricing); the
  margin squeeze when inflation outruns rate.
- Renewal price monitoring: the distribution of renewal changes, caps and the effect of rules on
  renewal pricing (dated example: the UK's 2022 requirement that renewal prices not exceed the
  equivalent new-business price).
- Implementation checks: intended versus achieved rate; rating errors.

**The numbers.** +8% rate with the mix shift gives +13.88% average premium; +8% written evenly
earns 4% in year 1 and 8% in year 2; with 10% claims inflation the loss ratio goes 60.5% → 64.0%
→ 67.8%; holding the loss ratio needs +10%, so 8% leaves a 1.85% gap.

**Python.** Price-walk decomposition; earned-rate calculator; rate-adequacy chart.

**Showpiece and decisions.** Two lines (rate earned, claims inflation) with the margin between
them shrinking. Decision: "Premium is up 14%: is the book adequately priced?"

**Quiz focus.** Price walk; earned rate; adequacy gap.

**Traps.** Reporting average premium change as rate; forgetting earning-through; comparing written
rate with earned claims.

**Terms.** Rate change, premium change, like-for-like, price walk, risk change, written rate,
earned rate, earning-through, rate adequacy, margin squeeze, renewal price change.

### Episode 6. Mix and segmentation (The Mixing Room)

**Purpose.** See the book as segments and manage the blend.

**Topics.**
- Mix: the shares of segments, channels and covers; why a book's result can change with no
  change in any segment.
- **Price-volume-mix** decomposition of premium and of underwriting result.
- Profitability maps: two-way and heat-map views (age × vehicle group, region × channel),
  with credibility (from pricing) for thin cells.
- **Adverse selection:** being cheaper than the market where the risk is worse; signs in new
  business mix (rising share of high-risk profiles after a price change).
- Target segments, growth and shrink strategies.

**The numbers.** Young drivers +50% with no other change: loss ratio 60.5% → 61.1% and average
premium +5.45%, entirely from mix.

**Python.** Mix tables; price-volume-mix function whose parts sum exactly to the total; heat maps.

**Showpiece and decisions.** Coloured segment blocks reshuffle; the total moves while each block
stands still. Decision: "The loss ratio rose 0.6 points: what changed?"

**Quiz focus.** Mix effects; decomposition; spotting adverse selection.

**Traps.** Celebrating growth that is all in the worst segment; reading mix effects as segment
deterioration; acting on thin cells.

**Terms.** Price-volume-mix, profitability map, adverse selection, target segment, growth
strategy (mix and segment were met in episodes 1 and 2; here they get their full treatment).

### Episode 7. Claims trends from the portfolio view (The Claims Floor)

**Purpose.** Read claims experience by cover and cause, and turn it into action.

**Topics.**
- Motor covers and their drivers: accidental damage, third-party property damage, third-party
  bodily injury, theft, fire, windscreen, add-ons.
- Frequency and severity trends by cover; the effect of mileage, weather, road use and seasons.
- **Claims inflation drivers:** repair labour and parts, paint and materials, advanced
  driver-assistance system (ADAS) calibration, electric-vehicle repairs and total losses,
  used-car values, hire and replacement vehicles, bodily-injury awards and reforms (labelled by
  market and date).
- Large losses and their watch-list; catastrophe and weather events (hail, flood, storms).
- Working with claims: cycle times, repair networks, total-loss decisions, recoveries, fraud
  referrals; claims-handling initiatives as portfolio levers.
- Linking claims trends to reserving (ultimate loss ratios) and pricing (trend assumptions).

**The numbers.** Splitting a loss-ratio rise into frequency and severity by cover; how a 10%
severity trend on one cover moves the book's loss ratio by its share of claims.

**Python.** Frequency and severity trend tables on the real claims data; contribution analysis.

**Showpiece and decisions.** A bar of claims splits into covers, each with its own trend line.
Decision: "Severity jumped this quarter: inflation, mix of vehicles, or a few large claims?"

**Quiz focus.** Cover drivers; contribution to loss-ratio change; matching causes to actions.

**Traps.** Treating all inflation as general inflation; missing a vehicle-mix shift (more electric
or prestige vehicles); one large claim read as a trend.

**Terms.** Accidental damage, third-party property damage, third-party bodily injury, theft,
windscreen, claims inflation drivers, ADAS, total loss, cycle time, repair network, recovery,
large-loss watch-list, weather event.

### Episode 8. Market and competitors (The Window)

**Purpose.** Know where the book stands in the market and react sensibly to competitors.

**Topics.**
- Market price indices and published premium indices (dated); competitor rate moves.
- Competitive position: price relative to market by segment, rank on comparison sites, market
  share, quote share.
- Reading competitor behaviour: market cycles (soft and hard markets), who is chasing growth,
  who is correcting.
- When to follow and when not to; avoiding a race to the bottom.
- Market intelligence sources and their limits; legal limits on sharing information.

**The numbers.** A competitor cuts 5% in one segment: the conversion effect from episode 4 against
the margin given up; the break-even volume gain needed to justify matching.

**Python.** Competitive-position table; break-even volume calculator.

**Showpiece and decisions.** A comparison-site ranking reshuffles live as prices change.
Decision: "A rival cut prices 5% for young drivers: follow, partly follow, or hold?"

**Quiz focus.** Market position; break-even volume; cycle reasoning.

**Traps.** Matching every move; using market price as a substitute for your own loss cost;
ignoring that a rival may be mispricing.

**Terms.** Market index, competitive position, relative price, market share, quote share,
underwriting cycle, soft market, hard market, break-even volume.

### Episode 9. Underwriting appetite, rules and fraud (The Gate)

**Purpose.** Control which risks the book accepts, and on what terms.

**Topics.**
- Appetite: who the book wants and does not want; documenting it.
- Underwriting rules at quote: declines, referrals, loadings, excess levels, cover restrictions,
  vehicle and driver criteria; their effect on conversion and mix.
- Validation data at quote (claims, licence and vehicle checks, where available).
- **Fraud:** application fraud and misrepresentation, ghost broking, staged and exaggerated
  claims, organised fraud; red flags; working with counter-fraud teams.
- Monitoring rules: decline and referral rates, overrides, rule leakage.

**The numbers.** A new decline rule removes 3% of quotes with a loss ratio of 110%: the effect on
volume, mix and the book's loss ratio.

**Python.** Rule-impact simulation on the Tiny Book; referral and decline monitoring.

**Showpiece and decisions.** Risks arrive at a gate; rules open, load or close it. Decision: "Add a
decline rule, a loading, or an excess change?"

**Quiz focus.** Rule impact; fraud indicators; appetite statements.

**Traps.** Rules that drift out of date; rules that create unfair outcomes; declining whole
segments when a price change would do.

**Terms.** Underwriting appetite, underwriting rule, loading, misrepresentation, application fraud, ghost broking, staged claim, override, rule leakage.

### Episode 10. Distribution and partners (The Partners' Room)

**Purpose.** Manage the channels and partners through which the book is sold.

**Topics.**
- Channel economics: acquisition cost per sale, commission, conversion and retention by channel;
  channel loss ratios and combined ratios.
- Brokers, affinity and partnership schemes, embedded insurance (for example sold with a car).
- **Delegated authority** and oversight of partners who price, sell or handle claims for the book.
- Partner reviews and negotiations: volume, mix, commission, profit share.
- Marketing spend and its return.

**The numbers.** Channel combined ratios including acquisition cost; the commission rate at which
a partner's business breaks even.

**Python.** Channel profitability table; partner scorecard.

**Showpiece and decisions.** Channel pipes feeding the book, each with its own cost tap. Decision:
"A partner asks for 3 points more commission for 20% more volume: accept?"

**Quiz focus.** Channel economics; break-even commission; oversight duties.

**Traps.** Judging partners on volume alone; profit-share terms that reward the wrong behaviour;
weak oversight of delegated authority.

**Terms.** Acquisition cost, broker, affinity scheme, partnership, embedded insurance,
delegated authority, profit share, partner scorecard (channel was met in episode 1, commission in
episode 2).

### Episode 11. Taking action and testing it (The Lever Room)

**Purpose.** Choose the right action, get it implemented, and prove its effect.

**Topics.**
- The action cycle: diagnose → options → expected impact → decision → implementation → measurement.
- Lever menu: base rate, relativities by segment, underwriting rules, discounts, prices of optional extra covers,
  excess structures, marketing, channel terms, claims initiatives.
- Estimating impact: premium, volume (elasticity), mix, loss ratio; second-order effects.
- Working with pricing to implement a change; change control and testing in the rating engine.
- **Measuring impact:** before-and-after with care; control groups and randomised price tests
  where permitted; reading test results with confidence intervals.
- Unintended consequences and roll-back.

**The numbers.** A +5% rate on young drivers: expected premium, volume (elasticity −3) and loss-
ratio effect; a test with control and treated groups and whether the difference is significant.

**Python.** An impact model; a test-analysis notebook (difference and its standard error).

**Showpiece and decisions.** Levers on a panel move gauges for premium, volume and loss ratio.
Decision: "The loss ratio is 4 points above plan: which lever first?"

**Quiz focus.** Lever choice; impact estimates; reading test results.

**Traps.** Several changes at once (no way to measure any); before-and-after without allowing for
seasonality or market moves; tests that breach fairness rules.

**Terms.** Action plan, lever, impact assessment, second-order effect, change control,
rating engine, control group, price test, A/B test, roll-back.

### Episode 12. Planning, forecasting and variance (The Planning Table)

**Purpose.** Build the plan, track against it, and explain every variance.

**Topics.**
- The plan's building blocks: policy count × average premium (volume, rate, mix) and loss cost ×
  exposure (frequency, severity, trend), plus expenses, commission and reinsurance.
- Assumptions from pricing (trend, rate plan) and reserving (prior-year ultimate loss ratios).
- Rolling forecasts and reforecasts.
- **Variance analysis:** volume, price, mix and claims variances that sum to the total.
- Scenarios and sensitivities: inflation shock, competitor price war, weather year.

**The numbers.** Month versus plan: premium −20,000 (−4.7%), loss ratio +3.5 points, underwriting
result 18,450 against 34,400 planned; splitting the 15,950 shortfall into volume and loss-ratio
effects.

**Python.** A small plan and forecast model; variance waterfall chart.

**Showpiece and decisions.** A waterfall bridges plan to actual, bar by bar. Decision: "Reforecast
now, or hold the plan and act?"

**Quiz focus.** Plan arithmetic; variance decomposition; scenario reasoning.

**Traps.** Plans built on optimistic rate and inflation; variances that do not sum; changing the
plan to hide a miss.

**Terms.** Business plan, budget, assumption, forecast, reforecast, variance, volume variance,
price variance, mix variance, claims variance, scenario, sensitivity, waterfall chart.

### Episode 13. Customer value and retention (The Customer Lounge)

**Purpose.** Look beyond one year: the value of a customer over time, within fair-value rules.

**Topics.**
- **Customer lifetime value:** margin per year, expected years (from retention), acquisition cost.
- Cohort analysis: results of each year's new customers over their renewals.
- Retention drivers: price change at renewal, service, claims experience, tenure.
- Add-ons (breakdown, legal expenses, courtesy car, key cover) and their contribution and conduct
  risks.
- Fair value: whether products and add-ons offer customers reasonable value (dated regulatory
  examples labelled by market).

**The numbers.** Margin 90 a year; value ≈ 90 ÷ (1 − 0.80) − 80 = 370; at 85% retention 520
(+33% on the margin stream).

**Python.** Lifetime-value and cohort tables.

**Showpiece and decisions.** Customers walk through renewal doors; some leave each year; value
accumulates. Decision: "Discount at new business to win customers you will price up later?" (and
why rules in some markets forbid it).

**Quiz focus.** Lifetime value; cohort reading; add-on value.

**Traps.** "Buying" customers on the assumption of later price rises; add-ons with poor value;
ignoring claims service as a retention driver.

**Terms.** Customer lifetime value, cohort, tenure, add-on, ancillary income, fair value,
renewal discount.

### Episode 14. Reinsurance, capital and risk appetite (The Vault)

**Purpose.** Understand the limits within which the book must operate.

**Topics.**
- Motor reinsurance: excess of loss (per claim and per event), quota share; why bodily-injury
  claims can be very large and long-lasting (including periodic payments in some markets).
- Gross versus net results; reinsurance cost as part of the book's economics.
- Capital: why the book consumes capital; return on capital; how growth and volatility affect it.
- Risk appetite statements and limits: loss-ratio tolerance, large-loss exposure, concentration
  (regions, vehicle types), catastrophe accumulation (hail, flood).
- The reinsurance renewal and the information the manager provides.

**The numbers.** Excess of loss 1m xs 1m on a 2.5m bodily-injury claim: recovery 1.0m, net 1.5m
(the part above 2m comes back to the insurer without a higher layer).

**Python.** Gross-to-net calculator; large-loss exposure by layer.

**Showpiece and decisions.** A huge claim falls through layers of protection. Decision: "Raise the
retention to save premium?"

**Quiz focus.** Layers and recoveries; gross versus net; appetite limits.

**Traps.** Managing gross results only; growth that breaches concentration limits; forgetting
reinsurance cost in segment profitability.

**Terms.** Excess of loss, retention, layer, quota share, periodic payment order, gross-to-net,
capital, return on capital, risk appetite statement, concentration, accumulation.

### Episode 15. Conduct, regulation and governance (The Committee Room)

**Purpose.** Run the book fairly, compliantly and with sound decision-making.

**Topics.**
- Fair pricing and customer outcomes: price differentials between customer groups, renewal
  pricing rules, vulnerable customers, discrimination rules (dated examples: the EU's 2012 ban on
  gender-based pricing; the UK's 2022 pricing-practices rules and 2023 Consumer Duty).
- Product governance: target market, fair-value assessments, product reviews.
- Complaints and their signals; conduct MI.
- Data protection and fair use of data in pricing and underwriting.
- Governance: pricing and underwriting committees, sign-offs, documentation, audit trails,
  model risk; what goes into a committee paper.

**The numbers.** Reading a price-differential table between tenure groups; checking a renewal
price against the equivalent new-business price.

**Python.** A conduct check notebook (price differentials, renewal versus new-business).

**Showpiece and decisions.** A committee meeting where each paper is challenged. Decision: "Is this
proposed change fair, and is it evidenced well enough to approve?"

**Quiz focus.** Conduct principles; governance steps; what evidence a committee needs.

**Traps.** Optimising price without a fairness check; undocumented decisions; treating compliance
as a final sign-off instead of a design input.

**Terms.** Conduct risk, fair pricing, customer outcomes, vulnerable customer, price
differential, product governance, target market, fair-value assessment, complaint, pricing
committee, sign-off, audit trail, model risk.

### Episode 16. What is changing, and the classic failures (The Horizon)

**Purpose.** Prepare for structural change and avoid the mistakes that sink motor books.

**Topics.**
- **Structural change:** electric vehicles (repair costs, battery damage, total losses),
  ADAS and automation, connected cars and telematics, usage-based and pay-as-you-drive
  products, embedded insurance, climate and weather volatility, changing car ownership.
- **Classic failures** (each a case to diagnose): chasing volume into the wrong segment;
  rate that lags claims inflation; mix drift unnoticed; acting on noise; matching competitors
  into losses; ignoring prior-year deterioration; rules out of date; partner terms rewarding
  volume; conduct breaches from aggressive renewal pricing; plans built on hope.
- The portfolio manager's checklist, and a personal operating rhythm.

**The numbers.** Re-diagnosing the Tiny Book's year: which of the year's movements were rate,
mix, inflation, noise or prior-year development.

**Python.** The completed portfolio toolkit run end to end on the Tiny Book.

**Showpiece and decisions.** "Repair tickets": each a symptom; the learner diagnoses the cause,
then the measured explanation plays out.

**Quiz focus.** Diagnosis; trend reasoning; checklist use.

**Traps.** (the episode itself) Waiting for certainty before acting; acting on everything at once.

**Terms.** Electric vehicle, telematics, usage-based insurance, pay-as-you-drive, connected car,
autonomous features, climate volatility, operating rhythm, portfolio checklist.

---

## 9. Practice: The Lab

**Build from scratch** (interactive exercises on the Tiny Book, each ending with a check):
1. Build the monthly MI pack: KPIs, control charts, triggers.
2. Decompose a year's premium and result into price, volume and mix.
3. Assess a proposed action: impact on premium, volume and loss ratio; recommend.
4. Build next year's plan and explain a month's variance.

**Guides for the learner's own computer:**
1. Set up the portfolio toolkit notebooks.
2. Run a portfolio view of the real claims data (segments, trends, mix).
3. Simulate a price test and analyse it.
4. Produce a one-page monthly portfolio report.

---

## 10. Case bank

15–20 cases of rising difficulty, each with a short quote, table or chart from a real public
source, a link, questions and a model answer. Sources: insurers' published annual reports and
results presentations (motor combined ratios, commentary on claims inflation and rate),
industry statistics, regulators' published reviews and rules, and repair-cost or inflation
indices. Quotes are short, read on the page, and logged with their URL and date; nothing is
invented.

Example case types: explaining a published motor combined-ratio movement; judging whether a
stated rate increase keeps up with stated claims inflation; reading a regulator's findings on
renewal pricing; assessing a company's growth commentary against its loss ratio; spotting
prior-year development behind a calendar-year improvement.

---

## 11. Capstone

**Run the Tiny Book for a year.** The learner receives twelve months of simulated trading,
claims and market data, released month by month, plus quarterly reserving outputs:
1. Produce each month's MI and flag issues against triggers.
2. Diagnose each issue (price, volume, mix, claims trend, market, noise, data).
3. Propose actions with impact estimates and the governance each needs.
4. Reforecast at each quarter; explain variances.
5. Prepare a committee paper for one major change (for example a rate increase in response to
   claims inflation), including fairness checks.
6. Write the year-end review and next year's plan.
Scoring compares the learner's decisions with the scenario's hidden causes and their outcomes.

---

## 12. Glossary

A searchable glossary runs alongside all episodes; each term links to its episode. Pricing and
reserving terms carry a note pointing to those courses. Core terms are those in the concept
spine (section 14).

**Upkeep:** market statistics, regulatory examples and claims-inflation drivers are dated and
reviewed about once a quarter.

---

## 13. Showpiece animated scenes

The topics that most need a rich animated scene: the volume funnel and comparison-site ranking
(4), the price walk and rate-versus-inflation margin (5), mix reshuffling with price-volume-mix
(6), claims splitting into covers and trends (7), the lever panel and its gauges (11), and the
plan-to-actual waterfall (12).

---

## 14. Concept spine (term → episode)

| Episode | Terms introduced |
|---|---|
| 1 | portfolio manager, book, segment, channel, levers, trading, stakeholders, business rhythm, appetite |
| 2 | gross written premium, earned premium, unearned premium, policies in force, vehicle-year, attritional claims, large claims, catastrophe claims, expense ratio, commission, commission ratio, combined ratio, underwriting result, accident-year view, calendar-year view, prior-year development, gross, net, mix |
| 3 | MI pack, dashboard, cut, leading indicator, lagging indicator, trigger, tolerance, RAG status, control chart, control limit, reconciliation |
| 4 | quote, conversion rate, sales, decline, referral, renewal invitation, retention rate, lapse rate, mid-term cancellation, price-comparison site, aggregator, rank position, elasticity, seasonality |
| 5 | rate change, premium change, like-for-like, price walk, risk change, written rate, earned rate, earning-through, rate adequacy, margin squeeze, renewal price change |
| 6 | price-volume-mix, profitability map, adverse selection, target segment, growth strategy |
| 7 | accidental damage, third-party property damage, third-party bodily injury, theft, windscreen, ADAS, total loss, cycle time, repair network, recovery, large-loss watch-list, weather event |
| 8 | market index, competitive position, relative price, market share, quote share, underwriting cycle, soft market, hard market, break-even volume |
| 9 | underwriting appetite, underwriting rule, loading, misrepresentation, application fraud, ghost broking, staged claim, override, rule leakage |
| 10 | acquisition cost, broker, affinity scheme, partnership, embedded insurance, delegated authority, profit share, partner scorecard |
| 11 | action plan, impact assessment, second-order effect, change control, rating engine, control group, price test, A/B test, roll-back |
| 12 | business plan, budget, assumption, forecast, reforecast, variance, volume variance, price variance, mix variance, claims variance, scenario, sensitivity, waterfall chart |
| 13 | customer lifetime value, cohort, tenure, add-on, ancillary income, fair value, renewal discount |
| 14 | excess of loss, retention (reinsurance), layer, quota share, periodic payment order, gross-to-net, capital, return on capital, risk appetite statement, concentration, accumulation |
| 15 | conduct risk, fair pricing, customer outcomes, vulnerable customer, price differential, product governance, target market, fair-value assessment, complaint, pricing committee, sign-off, audit trail, model risk |
| 16 | electric vehicle, telematics, usage-based insurance, pay-as-you-drive, connected car, autonomous features, climate volatility, operating rhythm, portfolio checklist |

Assumed from the sister courses (not re-taught): loss cost, frequency, severity, relativity,
GLM, rating factor, base rate, credibility, loss ratio, ultimate loss ratio, IBNR, case reserve,
development, actual versus expected, earned/written basics, claims inflation (loss-cost trend), excess (deductible).

---

## 15. Assessment

- Each episode: 15 questions (about 10 new, 5 from earlier episodes), fresh numbers every attempt,
  pass mark 80%, unlimited retries; each wrong answer explains why and names its episode.
- Formats: numeric entry (ratios, decompositions, impacts), diagnose-the-cause, choose the lever,
  rank the actions, read a dashboard or chart, spot the error in an MI table, short scenarios. No
  free-text answers.
- Optional notebook exercises with automatic checks; spaced review (a week and a month); a
  results page showing weak topics.

---

## 16. Owner decisions (answered 2026-12-13)

1. **Market focus:** market-neutral. Existing regulatory and market examples stay, labelled
   with their market and date; no market-specific material is added.
2. **Product scope:** private cars only.
3. **Role focus:** insurer-side portfolio manager.
4. **Real material:** public sources (annual reports, results presentations, regulator
   publications, industry statistics) for the case bank; simulated data for the capstone.
5. **Python depth:** notebooks optional and light, not assessed.

**Revisions to the first draft (2026-12-13):** segment and channel are introduced in episode 1
and mix (in one line) in episode 2, because the Tiny Book and the MI cuts use them from the
start; episode 1 no longer names the combined ratio before episode 2; episode 3 no longer uses
"conversion" before episode 4; claims inflation is assumed from the pricing course; sales,
growth strategy and assumption added to the spine; commission introduced in episode 2;
excess assumed from the pricing course; episode 1 says "fair treatment of customers" and
episode 11 "optional extra covers" so customer outcomes (15) and add-on (13) are not used early.

---

## Appendix: figure check

All Tiny Book figures were produced by one script (`tiny_book.py`, standard-library Python) and
reconcile: segment premiums and claims sum to the book totals (5,150,000 and 3,114,000); the
price walk multiplies exactly (1.08 × 1.05448 = 1.13884); the variance example's underwriting
results follow from premium × (1 − loss ratio − 30%).

**Rounding corrections (2026-12-13, from the course bible's rounding rule).** Figures shown
together are computed from the rounded numbers shown beside them: the mix factor is shown to five
decimals (1.05448) so that 1.08 × 1.05448 = 1.13884 gives exactly +13.88%; the year-2 loss ratio is
60.5% × 1.10² ÷ 1.08 = **67.8%** (the first draft's 67.7% came from the unrounded 60.47%).
Generated by `tools/bible/` and checked by `tests/unit/tools/bible/test_tiny_book.py`.

"""spine.py: the concept spine, the single list of every term the course teaches and
the episode that first introduces it. tools/checks/term_order.py scans each episode's
files and fails if a term appears before the episode that introduces it, so no page
uses a word the learner has not met yet.

Filled from SYLLABUS.md section 14 (motor portfolio management, 16 episodes). Terms assumed
from the pricing and reserving courses (loss ratio, IBNR, claims inflation, excess, ...) are
not listed: they may be used anywhere.

Each SPINE entry: (term, episode, searchable, glossary)
  searchable: True to check this term's spelling in files (False for words too common to scan)
  glossary:   True if the term must have a glossary entry
Matching ignores case unless the term has capitals after its first letter (e.g. "ADAS").
"""

# Episode -> the terms it introduces, comma-separated, as in SYLLABUS.md section 14.
TERMS_BY_EPISODE = {
    1: 'portfolio manager, book, segment, channel, levers, trading, stakeholders, business rhythm, appetite',
    2: 'gross written premium, earned premium, unearned premium, policies in force, vehicle-year, attritional claims, large claims, catastrophe claims, expense ratio, commission, commission ratio, combined ratio, underwriting result, accident-year view, calendar-year view, prior-year development, gross, net, mix',
    3: 'MI pack, dashboard, cut, leading indicator, lagging indicator, trigger, tolerance, RAG status, control chart, control limit, reconciliation',
    4: 'quote, conversion rate, sales, decline, referral, renewal invitation, retention rate, lapse rate, mid-term cancellation, price-comparison site, aggregator, rank position, elasticity, seasonality',
    5: 'rate change, premium change, like-for-like, price walk, risk change, written rate, earned rate, earning-through, rate adequacy, margin squeeze, renewal price change',
    6: 'price-volume-mix, profitability map, adverse selection, target segment, growth strategy',
    7: 'accidental damage, third-party property damage, third-party bodily injury, theft, windscreen, ADAS, total loss, cycle time, repair network, recovery, large-loss watch-list, weather event',
    8: 'market index, competitive position, relative price, market share, quote share, underwriting cycle, soft market, hard market, break-even volume',
    9: 'underwriting appetite, underwriting rule, loading, misrepresentation, application fraud, ghost broking, staged claim, override, rule leakage',
    10: 'acquisition cost, broker, affinity scheme, partnership, embedded insurance, delegated authority, profit share, partner scorecard',
    11: 'action plan, impact assessment, second-order effect, change control, rating engine, control group, price test, A/B test, roll-back',
    12: 'business plan, budget, assumption, forecast, reforecast, variance, volume variance, price variance, mix variance, claims variance, scenario, sensitivity, waterfall chart',
    13: 'customer lifetime value, cohort, tenure, add-on, ancillary income, fair value, renewal discount',
    14: 'excess of loss, retention (reinsurance), layer, quota share, periodic payment order, gross-to-net, capital, return on capital, risk appetite statement, concentration, accumulation',
    15: 'conduct risk, fair pricing, customer outcomes, vulnerable customer, price differential, product governance, target market, fair-value assessment, complaint, pricing committee, sign-off, audit trail, model risk',
    16: 'electric vehicle, telematics, usage-based insurance, pay-as-you-drive, connected car, autonomous features, climate volatility, operating rhythm, portfolio checklist',
}

# Too common to scan for (still in the glossary).
NOT_SEARCHABLE = {"retention (reinsurance)"}

SPINE = [
    (term.strip(), ep, term.strip() not in NOT_SEARCHABLE, True)
    for ep, terms in TERMS_BY_EPISODE.items()
    for term in terms.split(",")
]


def introduced_in():
    return {term: ep for term, ep, _, _ in SPINE}

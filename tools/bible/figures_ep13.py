"""figures_ep13.py: Episode 13 (The Customer Lounge). Customer lifetime value built from
scenarios.customer_value (margin 90 a year, acquisition cost 80); the geometric series behind
expected years 1 / (1 - r); a retention table from 70% to 90%; a cohort of one year's new
customers (2,100 from scenarios.funnel, and a per-100 version for the doors picture) followed
over six years at 80% retention; channel retention differences (tiny_more.channels, 84% and 76%)
turned into customer values; add-ons with stated, simulated contributions; and the pricing
example (a new-business discount that cannot be priced up later).
Every derived figure is computed from the rounded figures shown beside it.

Stated assumptions (shown in the episode):
- A customer's first year is certain; each later year happens with probability r (the retention
  rate), so expected years = 1 + r + r^2 + ... = 1 / (1 - r).
- Margin 90 a year is premium 500 less 62% claims and 20% running costs; it stays level.
- Cohort customers are rounded to whole people year by year (80% of the rounded figure before).
- Channels: both earn the same margin of 90 a year; each pays its own acquisition cost per sale.
- Add-ons (simulated): price, take-up among 8,500 policies, share of price paid out in claims
  and share spent on running costs are stated here, not market data.
- Decision: a claims-service fix lifts retention 80% to 85%; the alternative cuts the cost of
  winning a customer by 10 (80 to 70); both cost the same to deliver.
- Pricing example: a 10% new-business discount (50 off a premium of 500).
"""
from tiny_book_model import book_figures, rnd
from tiny_book_more import channels
from tiny_book_scenarios import customer_value, funnel

RETENTION = 80
HORIZON = 6
SERIES_TERMS = 8
SLIDER_FROM, SLIDER_TO = 70, 90
DISCOUNT_PCT = 10

ADDONS = [
    # key, name, price a year, take-up %, % of price paid out, % of price on running costs
    ("breakdown", "Breakdown", 40, 30, 55, 25),
    ("legal", "Legal expenses", 30, 20, 35, 25),
    ("courtesy", "Courtesy car", 35, 20, 60, 20),
    ("key", "Key cover", 20, 10, 20, 25),
]


def years_expected(r_pct):
    return rnd(100 / (100 - r_pct), 2)


def stream(margin, r_pct):
    return rnd(margin * 100 / (100 - r_pct), 0)


def series(r_pct=RETENTION, n=SERIES_TERMS):
    """1 + r + r^2 + ...: terms to 2 decimals, partial sums of the rounded terms, and the limit."""
    r = r_pct / 100
    terms = [rnd(r ** k, 2) for k in range(n)]
    sums, run = [], 0
    for t in terms:
        run = rnd(run + t, 2)
        sums.append(run)
    exact = [rnd(sum(r ** j for j in range(k + 1)), 2) for k in range(n)]
    return {"r": r, "terms": terms, "partial_sums": sums, "exact_sums": exact,
            "limit": rnd(1 / (1 - r), 2), "one_minus_r": rnd(1 - r, 2)}


def retention_rows(cv):
    rows = []
    for r in range(SLIDER_FROM, SLIDER_TO + 1):
        s = stream(cv["margin"], r)
        rows.append({"retention_pct": r, "expected_years": years_expected(r), "stream": s,
                     "value": s - cv["acquisition_cost"]})
    return rows


def cohort(n, r_pct, cv, years=HORIZON):
    """One year's new customers followed over `years` years of renewals."""
    margin, cac = cv["margin"], cv["acquisition_cost"]
    rows, cust, cum = [], n, 0
    for t in range(1, years + 1):
        if t > 1:
            cust = rnd(cust * r_pct / 100, 0)
        m = cust * margin
        cum += m
        rows.append({"tenure": t, "customers": cust, "margin": m, "cumulative": cum,
                     "net": cum - n * cac, "net_per_customer": rnd((cum - n * cac) / n, 0)})
    full = n * (stream(margin, r_pct) - cac)
    return {"n": n, "retention_pct": r_pct, "rows": rows, "acquisition_total": n * cac,
            "full_value": full, "share_pct": rnd(rows[-1]["net"] / full * 100, 0)}


def channel_values(cv):
    ch = channels()
    out = []
    for key in ch["order"]:
        c = ch[key]
        s = stream(cv["margin"], c["retention_pct"])
        out.append({"key": key, "name": c["name"], "retention_pct": c["retention_pct"],
                    "expected_years": years_expected(c["retention_pct"]), "stream": s,
                    "cost_per_sale": c["cost_per_sale"], "value": s - c["cost_per_sale"],
                    "sales": c["sales"], "cohort_value": c["sales"] * (s - c["cost_per_sale"])})
    a, b = out
    return {"rows": out, "years_gap": rnd(a["expected_years"] - b["expected_years"], 2),
            "value_gap": a["value"] - b["value"], "value_gap_pct": rnd((a["value"] / b["value"] - 1) * 100, 0)}


def addons(cv):
    policies = book_figures()["pif"]
    rows = []
    for key, name, price, take, paid, costs in ADDONS:
        buyers = rnd(policies * take / 100, 0)
        income = buyers * price
        paid_out, run = rnd(income * paid / 100, 0), rnd(income * costs / 100, 0)
        contribution = income - paid_out - run
        rows.append({"key": key, "name": name, "price": price, "take_pct": take, "buyers": buyers,
                     "income": income, "paid_pct": paid, "paid_out": paid_out,
                     "cost_pct": costs, "running_costs": run, "contribution": contribution,
                     "contribution_pct": 100 - paid - costs,
                     "per_sale": rnd(price * (100 - paid - costs) / 100, 0)})
    income = sum(r["income"] for r in rows)
    contribution = sum(r["contribution"] for r in rows)
    per_policy = rnd(contribution / policies, 0)
    r80 = RETENTION
    value_with = stream(cv["margin"] + per_policy, r80) - cv["acquisition_cost"]
    return {"policies": policies, "rows": rows, "income": income, "contribution": contribution,
            "per_policy": per_policy, "per_policy_1dp": rnd(contribution / policies, 1), "value_with": value_with,
            "value_gain": value_with - (stream(cv["margin"], r80) - cv["acquisition_cost"])}


def pricing(cv):
    """A 10% new-business discount: hoped-for price rise against the rule that forbids it."""
    r = RETENTION
    discount = rnd(cv["premium"] * DISCOUNT_PCT / 100, 0)
    margin1 = cv["margin"] - discount
    base = stream(cv["margin"], r) - cv["acquisition_cost"]
    later = stream(cv["margin"], r) - cv["margin"]  # years 2 onward: 90 x (0.8 + 0.64 + ...)
    hoped = margin1 + later - cv["acquisition_cost"]
    held = stream(margin1, r) - cv["acquisition_cost"]
    stay = rnd(100 * r / 100, 0)
    return {"discount_pct": DISCOUNT_PCT, "discount": discount, "new_price": cv["premium"] - discount,
            "margin_year1": margin1, "base_value": base, "later_stream": later, "hoped_value": hoped,
            "held_margin": margin1, "held_value": held, "multiple": rnd(base / held, 1),
            "per_100_full": 100 * base, "per_100_held": 100 * held,
            "stay_anyway": stay, "dead_weight": stay * discount}


def service_choice(cv):
    """Better claims service (retention 80% to 85%) against a 10 cut in the cost of winning."""
    cut = 10
    a, b = cv["cases"]
    cac_after = cv["acquisition_cost"] - cut
    value_cut = a["margin_stream"] - cac_after
    return {"cac_cut": cut, "cac_after": cac_after, "value_cut": value_cut, "gain_cut": value_cut - a["value"],
            "value_service": b["value"], "gain_service": b["value"] - a["value"]}


def extra():
    cv = customer_value()
    f = funnel()
    return {"customer_value": cv, "series": series(), "series_85": series(85),
            "retention_rows": retention_rows(cv),
            "doors": cohort(100, RETENTION, cv), "cohort": cohort(f["sales"], RETENTION, cv),
            "channels": channel_values(cv), "addons": addons(cv), "pricing": pricing(cv), "service": service_choice(cv),
            "claims": rnd(cv["premium"] * cv["loss_ratio_pct"] / 100, 0),
            "costs": rnd(cv["premium"] * cv["expense_ratio_pct"] / 100, 0),
            "slider_from": SLIDER_FROM, "slider_to": SLIDER_TO}

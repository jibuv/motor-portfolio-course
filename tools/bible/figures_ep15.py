"""figures_ep15.py: Episode 15 (The Committee Room). Conduct and governance on the Tiny Book.
Every figure here is simulated (stated as such on screen) except the dated rules, which are
labelled with market and date:

- a price-differential table by tenure: the Tiny Book's 8,500 policies and 5,150,000 premium split
  into four tenure groups, each with its average premium and the equivalent new-business price
  (what a new customer with the same risk would pay through the same channel);
- one renewal checked against its equivalent new-business price;
- fair value: the core product's claims returned per 100 of premium against an add-on's;
- complaints by theme for six months (one theme rising);
- next year's rate change (+8%) for the committee paper, and a proposed extra loading on long tenure.
"""
from tiny_book_model import book_figures, pct, rnd
from tiny_book_scenarios import RATE, rate_adequacy

# Tenure group: name, policies, average premium, equivalent new-business price (simulated).
TENURE = [
    ("new", "New customers", 2100, 570, 570),
    ("t2", "2 to 3 years", 2400, 595, 578),
    ("t4", "4 to 6 years", 2200, 620, 585),
    ("t7", "7 years or more", 1800, 645, 586),
]


def tenure_table():
    rows = []
    for key, name, pif, prem, enbp in TENURE:
        rows.append({"key": key, "name": name, "pif": pif, "premium": prem, "enbp": enbp,
                     "gap": prem - enbp, "diff_pct": pct(prem / enbp - 1), "gwp": pif * prem})
    return {"rows": rows, "pif": sum(r["pif"] for r in rows), "gwp": sum(r["gwp"] for r in rows)}


def renewal_check():
    """A long-tenure renewal quoted at the group's average, against its equivalent new-business price."""
    quote, enbp = TENURE[3][3], TENURE[3][4]
    return {"quote": quote, "enbp": enbp, "over": quote - enbp, "cap": min(quote, enbp),
            "over_pct": pct((quote - enbp) / enbp), "cut_pct": pct((quote - enbp) / quote)}


def fair_value():
    book = book_figures()
    sold, price, claims = 2000, 30, 7200
    return {"core_claims_per_100": book["loss_ratio_pct"], "addon_sold": sold, "addon_price": price,
            "addon_premium": sold * price, "addon_claims": claims,
            "addon_claims_per_100": pct(claims / (sold * price))}


def complaints():
    themes = [("price", "Renewal price", [8, 9, 7, 9, 18, 24]),
              ("claims", "Claims handling", [14, 13, 15, 14, 15, 13]),
              ("other", "Everything else", [6, 5, 6, 7, 6, 6])]
    rows = [{"key": k, "name": n, "counts": c} for k, n, c in themes]
    totals = [sum(r["counts"][m] for r in rows) for m in range(6)]
    price = rows[0]["counts"]
    return {"months": ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], "rows": rows, "totals": totals,
            "price_first": price[0], "price_last": price[-1], "price_multiple": rnd(price[-1] / price[0], 1)}


def paper():
    """The committee paper: +8% rate, its case (rate adequacy) and its impact at constant volume."""
    book = book_figures()
    ra = rate_adequacy()
    rate_pct = pct(RATE, 0)
    return {"rate_pct": rate_pct, "premium": book["gwp"], "premium_impact": rnd(book["gwp"] * RATE, 0),
            "inflation_pct": ra["inflation_pct"], "lr0_pct": ra["lr0_pct"], "lr1_pct": ra["lr1_pct"],
            "lr2_pct": ra["lr2_pct"], "gap_pct": ra["gap_pct"]}


def loading():
    """The proposed extra 4% on renewals of 7+ years: their gap to new customers grows."""
    extra = 0.04
    quote, enbp = TENURE[3][3], TENURE[3][4]
    loaded = rnd(quote * (1 + extra), 2)
    return {"extra_pct": pct(extra, 0), "quote": quote, "loaded": loaded, "enbp": enbp,
            "gap_before": quote - enbp, "gap_after": rnd(loaded - enbp, 2),
            "diff_before_pct": pct(quote / enbp - 1), "diff_after_pct": pct(loaded / enbp - 1)}


def dated():
    """Dated regulatory examples (labelled with market and date on screen)."""
    return [{"market": "EU", "date": "December 2012", "year": 2012,
             "rule": "no price difference between women and men for the same risk"},
            {"market": "UK", "date": "January 2022", "year": 2022,
             "rule": "a renewal price may not exceed the equivalent new-business price"},
            {"market": "UK", "date": "July 2023", "year": 2023,
             "rule": "the Consumer Duty: good outcomes for retail customers, including fair value"}]


def extra():
    return {"tenure": tenure_table(), "renewal": renewal_check(), "fair_value": fair_value(),
            "complaints": complaints(), "paper": paper(), "loading": loading(), "dated": dated()}

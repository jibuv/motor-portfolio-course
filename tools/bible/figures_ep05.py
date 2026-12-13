"""figures_ep05.py: Episode 5 (The Price Board). Rate monitoring on the Tiny Book.

- like_for_like: one young driver renewed on the new rates (1,200 x 1.08).
- walk: the price walk on the book after the mix shift, shown only as average premium:
  605.88 -> 638.89 (mix) -> 638.89 (risk change, none this year) -> 690.00 (rate).
- earned: written versus earned rate month by month for +8% written evenly from 1 January.
- squeeze: two years of 10% claims inflation against the 8% rate, per 100 of today's premium.
- slider: the year-2 loss ratio for every whole rate taken, 0% to 22%.
- renewals: the spread of renewal price changes behind an 8% average (simulated).
- check: intended against achieved rate when one segment's change is missed.
Every derived figure is computed from the rounded figures shown beside it.
"""
from tiny_book_model import SEGMENTS, book_figures, rnd, segment_figures
from tiny_book_scenarios import earned_rate, price_walk, rate_adequacy

COSTS = 30  # running costs per 100 of premium (structural)
RENEWAL_BANDS = [(0, 425), (4, 1700), (8, 4250), (12, 1700), (16, 425)]  # change %, customers


def walk():
    pw = price_walk()
    mix_after = rnd(pw["avg_before"] * pw["mix_factor"], 2)
    risk_factor = 1.00
    risk_after = rnd(mix_after * risk_factor, 2)
    after = rnd(risk_after * pw["rate_factor"], 2)
    return {"before": pw["avg_before"], "mix_factor": pw["mix_factor"], "mix_pct": pw["mix_pct"],
            "after_mix": mix_after, "risk_factor": risk_factor, "after_risk": risk_after,
            "rate_factor": pw["rate_factor"], "rate_pct": pw["rate_pct"], "after": after,
            "combined_factor": pw["combined_factor"], "combined_pct": pw["combined_pct"],
            "check_factor": rnd(after / pw["avg_before"], 5),
            "added_wrongly_pct": pw["added_wrongly_pct"]}


def earned():
    er = earned_rate()
    rate = er["written_pct"]
    months = []
    for m in range(1, 25):
        share = min((m - 0.5) / 12, 1.0)
        months.append({"month": m, "written_pct": rate, "earned_pct": rnd(rate * share, 2)})
    year1 = rnd(sum(r["earned_pct"] for r in months[:12]) / 12, 2)
    return {"written_pct": rate, "year1_share_pct": rnd(er["year1_share"] * 100, 0),
            "year1_pct": er["year1_pct"], "year2_pct": er["year2_pct"], "months": months,
            "year1_monthly_average_pct": year1}


def squeeze():
    ra = rate_adequacy()
    er = earned_rate()
    lr0 = ra["lr0_pct"]
    rows = []
    for year, earned_pct, infl in ((0, 0.0, 1.0), (1, er["year1_pct"], ra["inflation_factor"]),
                                   (2, er["year2_pct"], rnd(ra["inflation_factor"] ** 2, 2))):
        premium = rnd(100 + earned_pct, 1)
        claims = rnd(lr0 * infl, 1)
        costs = rnd(premium * COSTS / 100, 1)
        rows.append({"year": year, "premium": premium, "claims": claims, "costs": costs,
                     "outgo": rnd(claims + costs, 1), "margin": rnd(premium - claims - costs, 1),
                     "inflation_factor": infl, "loss_ratio_pct": rnd(claims / premium * 100, 1)})
    gap_factor = rnd(ra["inflation_factor"] / rnd(1 + er["year2_pct"] / 100, 2), 4)
    return {"rows": rows, "inflation_pct": ra["inflation_pct"], "rate_needed_pct": ra["rate_needed_pct"],
            "gap_factor": gap_factor, "gap_pct": ra["gap_pct"], "lr1_pct": ra["lr1_pct"],
            "lr2_pct": ra["lr2_pct"], "two_year_factor": rnd(ra["inflation_factor"] ** 2, 2)}


def slider():
    """Year 2 after two years of inflation: claims 73.2 per 100 of today's premium, against
    premium 100 + the rate taken (fully earned); loss ratio = claims / premium."""
    ra = rate_adequacy()
    claims2 = squeeze()["rows"][2]["claims"]
    rows = []
    for r in range(0, 23):
        premium = 100 + r
        rows.append({"rate_pct": r, "premium": premium, "lr2_pct": rnd(claims2 / premium * 100, 1)})
    hold = next(r["rate_pct"] for r in rows if r["lr2_pct"] <= ra["lr0_pct"])
    return {"rows": rows, "claims": claims2, "two_year_factor": rnd(ra["inflation_factor"] ** 2, 2),
            "hold_rate_pct": hold}


def renewals():
    total = sum(n for _, n in RENEWAL_BANDS)
    mean = rnd(sum(c * n for c, n in RENEWAL_BANDS) / total, 1)
    return {"bands": [{"change_pct": c, "customers": n} for c, n in RENEWAL_BANDS],
            "total": total, "average_pct": mean}


def check():
    book = book_figures()
    rate = price_walk()["rate_pct"]
    rows = []
    for key, seg in SEGMENTS.items():
        s = segment_figures(seg)
        share = rnd(s["gwp"] / book["gwp"] * 100, 1)
        rows.append({"key": key, "name": s["name"], "premium": s["gwp"], "share_pct": share,
                     "achieved_if_missed_pct": rnd(rate * (100 - share) / 100, 2)})
    return {"intended_pct": rate, "rows": rows, "missed": "young",
            "achieved_pct": next(r["achieved_if_missed_pct"] for r in rows if r["key"] == "young")}


def extra():
    young = SEGMENTS["young"]["prem"]
    factor = price_walk()["rate_factor"]
    return {"like_for_like": {"before": young, "factor": factor, "after": rnd(young * factor, 2)},
            "walk": walk(), "earned": earned(), "squeeze": squeeze(), "slider": slider(),
            "renewals": renewals(), "check": check()}

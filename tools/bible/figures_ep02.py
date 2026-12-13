"""figures_ep02.py: Episode 2 (The Ledger). The Tiny Book's P&L on every basis.

Written versus earned (annual policies written evenly: half earned in the year of writing),
incurred claims split two ways, the 30% of costs split into commission (12%) and other expenses
(18%), per-policy economics, mix as a premium-weighted average of segment combined ratios,
accident-year versus calendar-year with a prior-year reserve release, and gross versus net of
a simple reinsurance cover. Every derived figure is computed from the rounded figures shown
beside it. Later episodes reuse COMMISSION_PCT and OTHER_EXPENSE_PCT via bibleFigures.ep02.
"""
from tiny_book_model import SEGMENTS, book_figures, pct, rnd, segment_figures

COMMISSION_PCT = 12       # commission paid to sellers, % of premium
OTHER_EXPENSE_PCT = 18    # every other running cost, % of premium (12 + 18 = the book's 30)
POLICY_MONTH_APRIL = 9    # a policy written on 1 April has 9 months in force by 31 December

# Incurred claims for the year, split by stage and by type (round illustrative amounts).
PAID, CASE_RESERVES = 1_800_000, 800_000
LARGE, CATASTROPHE = 300_000, 150_000

# Last year: same premium; claims first booked, then re-estimated this year (round amounts).
LAST_YEAR_BOOKED, LAST_YEAR_RESTATED = 3_050_000, 2_900_000

# A simple reinsurance cover: premium paid to the reinsurer, and its share of large claims.
REINSURANCE_PREMIUM, REINSURER_PAYS = 150_000, 50_000


def written_earned(book):
    gwp = book["gwp"]
    half = rnd(gwp / 2, 0)
    young = SEGMENTS["young"]["prem"]
    return {"gwp": gwp, "earned_in_year": half, "unearned_year_end": gwp - half,
            "steady_from_last_year": half, "steady_earned": half + half,
            "policy_premium": young, "july_earned": rnd(young / 2, 0),
            "july_unearned": young - rnd(young / 2, 0), "april_months": POLICY_MONTH_APRIL,
            "april_earned": rnd(young * POLICY_MONTH_APRIL / 12, 0)}


def first_year(book, we):
    claims = rnd(book["claims"] / 2, 0)
    return {"claims": claims, "lr_on_written_pct": pct(claims / we["gwp"]),
            "lr_on_earned_pct": pct(claims / we["earned_in_year"])}


def claims_split(book):
    total = book["claims"]
    return {"total": total, "paid": PAID, "case_reserves": CASE_RESERVES,
            "ibnr": total - PAID - CASE_RESERVES, "large": LARGE, "catastrophe": CATASTROPHE,
            "attritional": total - LARGE - CATASTROPHE}


def pnl(book):
    gwp = book["gwp"]
    commission = rnd(gwp * COMMISSION_PCT / 100, 0)
    other = rnd(gwp * OTHER_EXPENSE_PCT / 100, 0)
    lr = book["loss_ratio_pct"]
    return {"premium": gwp, "claims": book["claims"], "commission": commission,
            "other_expenses": other, "costs": commission + other,
            "result": gwp - book["claims"] - commission - other,
            "loss_ratio_pct": lr, "commission_ratio_pct": pct(commission / gwp),
            "expense_ratio_pct": pct(other / gwp),
            "combined_ratio_pct": rnd(lr + pct(commission / gwp) + pct(other / gwp), 1),
            "commission_pct": COMMISSION_PCT, "other_expense_pct": OTHER_EXPENSE_PCT}


def per_policy(book):
    loss_cost = rnd(book["claims"] / book["pif"], 2)
    return {"policies": book["pif"], "avg_premium": book["avg_premium"],
            "claim_count": book["claim_count"],
            "avg_claim": rnd(book["claims"] / book["claim_count"], 0),
            "loss_cost": loss_cost, "loss_ratio_pct": pct(loss_cost / book["avg_premium"])}


def mix(book):
    rows = []
    for key, seg in SEGMENTS.items():
        s = segment_figures(seg)
        rows.append({"key": key, "name": s["name"], "premium": s["gwp"],
                     "share_pct": pct(s["gwp"] / book["gwp"]),
                     "combined_ratio_pct": s["combined_ratio_pct"]})
    weighted = rnd(sum(r["share_pct"] * r["combined_ratio_pct"] for r in rows) / 100, 1)
    return {"rows": rows, "weighted_combined_pct": weighted}


def years(book):
    gwp = book["gwp"]
    release = LAST_YEAR_BOOKED - LAST_YEAR_RESTATED
    calendar = book["claims"] - release
    last_lr, this_lr = pct(LAST_YEAR_BOOKED / gwp), book["loss_ratio_pct"]
    cal_lr = pct(calendar / gwp)
    return {"premium": gwp, "last_booked": LAST_YEAR_BOOKED, "last_lr_pct": last_lr,
            "last_restated": LAST_YEAR_RESTATED, "last_restated_lr_pct": pct(LAST_YEAR_RESTATED / gwp),
            "release": release, "this_ay_claims": book["claims"], "this_ay_lr_pct": this_lr,
            "calendar_claims": calendar, "calendar_lr_pct": cal_lr,
            "calendar_change_pts": rnd(cal_lr - last_lr, 1), "ay_change_pts": rnd(this_lr - last_lr, 1),
            "calendar_combined_pct": rnd(cal_lr + 30, 1), "release_pts": pct(release / gwp),
            "calendar_result": book["underwriting_result"] + release}


def gross_net(book, p):
    net_premium = book["gwp"] - REINSURANCE_PREMIUM
    net_claims = book["claims"] - REINSURER_PAYS
    return {"gross_premium": book["gwp"], "reinsurance_premium": REINSURANCE_PREMIUM,
            "net_premium": net_premium, "gross_claims": book["claims"],
            "reinsurer_pays": REINSURER_PAYS, "net_claims": net_claims,
            "net_lr_pct": pct(net_claims / net_premium), "costs": p["costs"],
            "gross_result": p["result"], "net_result": net_premium - net_claims - p["costs"],
            "reinsurance_cost": REINSURANCE_PREMIUM - REINSURER_PAYS}


def extra():
    book = book_figures()
    we = written_earned(book)
    p = pnl(book)
    return {"written_earned": we, "first_year": first_year(book, we),
            "claims_split": claims_split(book), "pnl": p, "per_policy": per_policy(book),
            "mix": mix(book), "years": years(book), "gross_net": gross_net(book, p)}

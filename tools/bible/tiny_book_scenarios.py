"""tiny_book_scenarios.py: the situations the course builds on the Tiny Book.

Each function returns figures rounded as shown on screen; where a scene derives one figure from
others (a product, a sum), the result is computed from the rounded inputs shown beside it.
"""
import math

from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, book_totals, pct, rnd, with_pif

RATE = 0.08          # rate change taken next year
INFLATION = 0.10     # claims inflation a year
YOUNG_GROWTH = 1500  # young drivers' policies after 50% growth


def mix_shift():
    """Young drivers grow 50%, no rate change: everything moves by mix alone."""
    before, after = book_figures(), book_figures(with_pif(SEGMENTS, "young", YOUNG_GROWTH))
    factor = rnd(after["avg_premium"] / before["avg_premium"], 5)
    return {"young_pif_after": YOUNG_GROWTH, "before": before, "after": after,
            "avg_premium_factor": factor, "avg_premium_change_pct": rnd((factor - 1) * 100, 2)}


def price_walk():
    """Average premium change = rate x mix: 1.08 x 1.05448 = 1.13884 (+13.88%)."""
    mix = mix_shift()
    rate_factor = rnd(1 + RATE, 2)
    product = rnd(rate_factor * mix["avg_premium_factor"], 5)
    avg_after = rnd(mix["after"]["avg_premium"] * rate_factor, 2)
    return {"rate_pct": pct(RATE, 2), "rate_factor": rate_factor,
            "mix_factor": mix["avg_premium_factor"], "mix_pct": mix["avg_premium_change_pct"],
            "combined_factor": product, "combined_pct": rnd((product - 1) * 100, 2),
            "added_wrongly_pct": rnd(pct(RATE, 2) + mix["avg_premium_change_pct"], 2),
            "avg_before": mix["before"]["avg_premium"], "avg_after": avg_after}


def earned_rate():
    """A rate change written evenly from 1 January on annual policies earns half in year 1."""
    return {"written_pct": pct(RATE), "year1_share": 0.5, "year1_pct": pct(RATE * 0.5),
            "year2_pct": pct(RATE)}


def rate_adequacy():
    """10% claims inflation against 8% rate, chained from the loss ratio as shown (60.5%)."""
    lr0 = book_figures()["loss_ratio_pct"]
    earned1 = rnd(1 + RATE * 0.5, 2)
    infl = rnd(1 + INFLATION, 2)
    lr1 = rnd(lr0 * infl / earned1, 1)
    lr2 = rnd(lr0 * infl ** 2 / rnd(1 + RATE, 2), 1)
    return {"inflation_pct": pct(INFLATION), "lr0_pct": lr0, "earned_factor_y1": earned1,
            "inflation_factor": infl, "lr1_pct": lr1, "lr2_pct": lr2,
            "rate_needed_pct": pct(INFLATION), "gap_pct": pct((1 + INFLATION) / (1 + RATE) - 1, 2)}


def funnel():
    """One year of volume: quotes, sales, renewal invitations, renewals."""
    quotes, sales, invited, renewed = 70000, 2100, 8500, 6800
    lost = invited - renewed
    return {"quotes": quotes, "sales": sales, "invited": invited, "renewed": renewed,
            "conversion_pct": pct(sales / quotes), "retention_pct": pct(renewed / invited),
            "lapse_pct": pct(lost / invited), "pif_next": renewed + sales,
            "pif_change_pct": pct((renewed + sales) / invited - 1),
            "standstill_sales": lost, "standstill_conversion_pct": pct(lost / quotes)}


def elasticity(base_conversion=0.03, e=-3):
    """Illustrative elasticity: conversion x (1 + price change) ^ elasticity."""
    rows = []
    for change in (-0.05, 0.05):
        factor = rnd((1 + change) ** e, 3)
        rows.append({"price_change_pct": pct(change, 0), "factor": factor,
                     "conversion_pct": rnd(pct(base_conversion, 2) * factor, 2)})
    return {"elasticity": e, "base_conversion_pct": pct(base_conversion, 2), "moves": rows}


def customer_value():
    """Lifetime value: margin / (1 - retention) - acquisition cost."""
    prem, lr, exp, cac = 500, 0.62, 0.20, 80
    margin = rnd(prem * (1 - lr - exp), 0)
    out = {"premium": prem, "loss_ratio_pct": pct(lr, 0), "expense_ratio_pct": pct(exp, 0),
           "acquisition_cost": cac, "margin": margin, "cases": []}
    for r in (0.80, 0.85):
        stream = rnd(margin / (1 - r), 0)
        out["cases"].append({"retention_pct": pct(r, 0), "expected_years": rnd(1 / (1 - r), 2),
                             "margin_stream": stream, "value": stream - cac})
    a, b = out["cases"]
    out["stream_uplift_pct"] = pct(b["margin_stream"] / a["margin_stream"] - 1, 0)
    out["value_uplift_pct"] = pct(b["value"] / a["value"] - 1, 0)
    return out


def plan_vs_actual():
    """One month against plan; the shortfall splits exactly into volume and loss-ratio effects."""
    plan_gwp, act_gwp, plan_lr, act_lr = 430000, 410000, 0.62, 0.655
    margin_plan = 1 - plan_lr - EXPENSE_RATIO
    plan_res = rnd(plan_gwp * margin_plan, 0)
    act_res = rnd(act_gwp * (1 - act_lr - EXPENSE_RATIO), 0)
    volume = rnd((act_gwp - plan_gwp) * margin_plan, 0)
    lr_effect = rnd(-act_gwp * (act_lr - plan_lr), 0)
    return {"plan_gwp": plan_gwp, "actual_gwp": act_gwp, "gwp_gap": act_gwp - plan_gwp,
            "gwp_gap_pct": pct(act_gwp / plan_gwp - 1), "plan_lr_pct": pct(plan_lr),
            "actual_lr_pct": pct(act_lr), "lr_gap_pts": pct(act_lr - plan_lr),
            "plan_result": plan_res, "actual_result": act_res, "shortfall": act_res - plan_res,
            "volume_effect": volume, "loss_ratio_effect": lr_effect}


def noise():
    """Young drivers' monthly claim count: Poisson, so the standard deviation is the square root."""
    young = SEGMENTS["young"]
    policies_month = rnd(young["pif"] / 12, 2)
    expected = rnd(policies_month * young["freq"], 2)
    sd = rnd(math.sqrt(expected), 2)
    upper2 = rnd(expected + 2 * sd, 2)
    return {"policies_per_month": policies_month, "expected": expected, "sd": sd,
            "upper_2sd": upper2, "upper_3sd": rnd(expected + 3 * sd, 2),
            "high_month": 25, "high_month_sds": rnd((25 - expected) / sd, 2)}


def reinsurance():
    """Excess of loss 1m xs 1m on a 2.5m bodily-injury claim."""
    claim, retention, limit = 2_500_000, 1_000_000, 1_000_000
    recovery = min(max(claim - retention, 0), limit)
    return {"claim": claim, "retention": retention, "limit": limit, "recovery": recovery,
            "net": claim - recovery, "above_layer": max(claim - retention - limit, 0)}


def scenarios():
    """Every scenario, keyed for the bible."""
    return {"mix_shift": mix_shift(), "price_walk": price_walk(), "earned_rate": earned_rate(),
            "rate_adequacy": rate_adequacy(), "funnel": funnel(), "elasticity": elasticity(),
            "customer_value": customer_value(), "plan_vs_actual": plan_vs_actual(),
            "noise": noise(), "reinsurance": reinsurance(),
            "book_check": {"exact_claims": book_totals(SEGMENTS)["claims"]}}

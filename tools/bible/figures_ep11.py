"""figures_ep11.py: Episode 11 (The Lever Room). The impact of a rate change on young drivers
(premium, policies, loss ratio, result), a table of the same for every whole rate change from
-5% to +10% (the lever panel), a price test read with standard errors, a rating-engine slip and
a month 4 points above plan. Every derived figure is computed from the rounded figures shown
beside it, so the arithmetic on screen checks.

Stated assumptions (shown in the episode):
- With no change, young drivers stand still: 1,000 policies = 800 renewals (80% retention,
  scenarios.funnel) + 200 new sales.
- New business reacts with elasticity -3 (scenarios.elasticity); renewing customers react a
  third as strongly, elasticity -1.
- Those who leave have the same loss cost as those who stay (800); the episode then names this
  as the second-order effect to watch.
"""
import math

from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, pct, rnd, segment_figures
from tiny_book_scenarios import elasticity, funnel, noise

NB_ELASTICITY = -3
RENEWAL_ELASTICITY = -1


def young_row(rate_pct):
    """Young drivers after a whole-number rate change (in percent)."""
    young = segment_figures(SEGMENTS["young"])
    pif = young["pif"]
    renewals = rnd(pif * funnel()["retention_pct"] / 100, 0)
    new = pif - renewals
    factor = 1 + rate_pct / 100
    nb_factor = rnd(factor ** NB_ELASTICITY, 3)
    ren_factor = rnd(factor ** RENEWAL_ELASTICITY, 3)
    nb_after = rnd(new * nb_factor, 0)
    ren_after = rnd(renewals * ren_factor, 0)
    policies = nb_after + ren_after
    premium = rnd(young["premium"] * factor, 2)
    gwp = rnd(policies * premium, 0)
    costs = rnd(gwp * EXPENSE_RATIO, 0)
    claims = policies * young["loss_cost"]
    return {"rate_pct": rate_pct, "nb_factor": nb_factor, "ren_factor": ren_factor,
            "new_before": new, "renewals_before": renewals,
            "new_after": nb_after, "renewals_after": ren_after, "policies": policies,
            "policies_change": policies - pif, "policies_change_pct": pct(policies / pif - 1),
            "premium": premium, "gwp": gwp, "gwp_change": gwp - young["gwp"],
            "gwp_change_pct": pct(gwp / young["gwp"] - 1), "costs": costs, "claims": claims,
            "loss_ratio_pct": pct(young["loss_cost"] / premium), "result": gwp - costs - claims}


def impact():
    """+5% on young drivers, the episode's worked example, with the book before and after."""
    row = young_row(5)
    base = young_row(0)
    book = book_figures()
    book_gwp = book["gwp"] + row["gwp_change"]
    book_claims = book["claims"] + (row["claims"] - base["claims"])
    return {**row, "base": base, "loss_cost": segment_figures(SEGMENTS["young"])["loss_cost"],
            "nb_elasticity": NB_ELASTICITY, "renewal_elasticity": RENEWAL_ELASTICITY,
            "retention_pct": funnel()["retention_pct"],
            "nb_change_pct": pct(row["new_after"] / row["new_before"] - 1),
            "lr_change_pts": rnd(row["loss_ratio_pct"] - base["loss_ratio_pct"], 1),
            "result_change": row["result"] - base["result"],
            "claims_change": row["claims"] - base["claims"],
            "book_gwp_after": book_gwp, "book_claims_after": book_claims,
            "book_lr_before_pct": book["loss_ratio_pct"],
            "book_lr_after_pct": pct(book_claims / book_gwp)}


def proportion_test(n, control_sales, treated_sales):
    """Conversion in two randomised groups, the gap, and its standard error (in points)."""
    p1 = rnd(control_sales / n * 100, 2)
    p2 = rnd(treated_sales / n * 100, 2)
    se1 = rnd(math.sqrt(p1 / 100 * (1 - p1 / 100) / n) * 100, 2)
    se2 = rnd(math.sqrt(p2 / 100 * (1 - p2 / 100) / n) * 100, 2)
    se = rnd(math.sqrt(se1 ** 2 + se2 ** 2), 2)
    gap = rnd(p1 - p2, 2)
    return {"n": n, "control_sales": control_sales, "treated_sales": treated_sales,
            "control_pct": p1, "treated_pct": p2, "gap_pts": gap,
            "control_se": se1, "treated_se": se2, "se": se, "ses": rnd(gap / se, 1),
            "significant": gap / se >= 2}


def slip():
    """A rate keyed as x1.50 instead of x1.05: what elasticity -3 predicts for new sales."""
    row = young_row(5)
    wrong = rnd(1.50 ** NB_ELASTICITY, 3)
    seen = rnd(row["new_before"] * wrong, 0)
    return {"intended_factor": 1.05, "keyed_factor": 1.50, "expected_factor": row["nb_factor"],
            "new_before": row["new_before"], "expected_new": row["new_after"],
            "expected_change_pct": pct(row["new_after"] / row["new_before"] - 1),
            "keyed_nb_factor": wrong, "seen_new": seen,
            "seen_change_pct": pct(seen / row["new_before"] - 1)}


def above_plan():
    """A month 4 points above plan: young-driver frequency 0.20 -> 0.24, the rest +46,000."""
    book = book_figures()
    young = segment_figures(SEGMENTS["young"])
    freq_now = 0.24
    cost_now = rnd(freq_now * young["severity"], 0)
    young_extra = young["pif"] * (cost_now - young["loss_cost"])
    other_extra = 46000
    actual = book["claims"] + young_extra + other_extra
    young_pts = pct(young_extra / book["gwp"])
    other_pts = pct(other_extra / book["gwp"])
    return {"plan_lr_pct": book["loss_ratio_pct"], "actual_lr_pct": pct(actual / book["gwp"]),
            "gap_pts": rnd(young_pts + other_pts, 1), "young_pts": young_pts, "other_pts": other_pts,
            "young_freq_before": young["frequency"], "young_freq_now": freq_now,
            "young_cost_before": young["loss_cost"], "young_cost_now": cost_now,
            "young_lr_now_pct": pct(cost_now / young["premium"]),
            "young_premium_plus5": young_row(5)["premium"],
            "young_lr_plus5_pct": pct(cost_now / young_row(5)["premium"]),
            "young_extra": young_extra, "other_extra": other_extra, "gwp": book["gwp"]}


def before_after():
    """A before-and-after look that cannot separate the price from the season and a rival."""
    before, after, season = 3.00, 2.45, -0.30
    return {"before_pct": before, "after_pct": after, "gap_pts": rnd(after - before, 2),
            "usual_september_pts": season, "left_unexplained_pts": rnd(after - before - season, 2)}


def extra():
    return {"impact": impact(), "panel": [young_row(r) for r in range(-5, 11)],
            "small_test": proportion_test(4000, 120, 104),
            "big_test": proportion_test(20000, 600, 518),
            "predicted_conversion_pct": elasticity()["moves"][1]["conversion_pct"],
            "noise_sds": noise()["high_month_sds"], "slip": slip(), "above_plan": above_plan(),
            "before_after": before_after()}

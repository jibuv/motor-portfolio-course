"""figures_ep03.py: Episode 3 (The Control Room). Control limits for young drivers' monthly
claim count (Poisson: sd = square root of the expected count), a simulated twelve-month series
for the control chart (a fixed list, labelled simulated on screen), the chance of a month as high
as 25 by noise alone, a small segment's noisier count, and February's dashboard tiles with their
RAG status, including a premium figure that changes once the MI is reconciled with finance.
"""
import math

from tiny_book_model import SEGMENTS, pct, rnd
from tiny_book_scenarios import noise

# Simulated young-driver claim counts, February last year to January (all within 2 sd),
# then this February (the high month) and March (back in the band).
SIMULATED = [17, 14, 20, 15, 18, 13, 16, 22, 15, 19, 12, 17]
NEXT_MONTH = 17
MONTHS = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"]

TOLERANCE_PCT, RED_PCT = 3, 6          # money tiles: green within 3%, amber to 6%, red beyond
TOLERANCE_PTS, RED_PTS = 2, 4          # loss-ratio tile, in points
PLAN_PREMIUM, MI_PREMIUM, FINANCE_PREMIUM = 440_000, 416_000, 429_000   # February
JANUARY_PREMIUM = 436_000               # January: MI and finance agree
NEW_POLICIES, LR_YTD = 172, 61.0        # February's new policies; loss ratio, year to date
PRESTIGE_MONTH = 8                       # a high month for prestige cars


def poisson_tail(lam, k):
    """P(X >= k) for a Poisson count with mean lam."""
    return 1 - sum(math.exp(-lam) * lam ** i / math.factorial(i) for i in range(k))


def rag_sd(z):
    return "green" if abs(z) <= 2 else "amber" if abs(z) <= 3 else "red"


def rag_pct(change, tol, red):
    return "green" if abs(change) <= tol else "amber" if abs(change) <= red else "red"


def chart():
    n = noise()
    e, sd = n["expected"], n["sd"]
    p = poisson_tail(e, n["high_month"])
    return {"expected": e, "sd": sd, "policies_per_month": n["policies_per_month"],
            "upper_2sd": n["upper_2sd"], "upper_3sd": n["upper_3sd"],
            "lower_2sd": rnd(e - 2 * sd, 2), "lower_3sd": rnd(e - 3 * sd, 2),
            "two_sd": rnd(2 * sd, 2), "three_sd": rnd(3 * sd, 2),
            "high_month": n["high_month"], "high_month_sds": n["high_month_sds"],
            "excess": rnd(n["high_month"] - e, 2),
            "chance_one_in": rnd(1 / p, 0), "chance_pct": pct(p),
            "year_chance_pct": pct(1 - (1 - p) ** 12, 0),
            "simulated": SIMULATED, "simulated_mean": rnd(sum(SIMULATED) / len(SIMULATED), 2),
            "next_month": NEXT_MONTH, "next_month_sds": rnd((NEXT_MONTH - e) / sd, 2), "months": MONTHS}


def small_segment():
    seg = SEGMENTS["prestige"]
    per_month = rnd(seg["pif"] / 12, 2)
    e = rnd(per_month * seg["freq"], 2)
    sd = rnd(math.sqrt(e), 2)
    return {"policies": seg["pif"], "policies_per_month": per_month, "frequency": seg["freq"],
            "expected": e, "sd": sd, "two_sd": rnd(2 * sd, 2), "upper_2sd": rnd(e + rnd(2 * sd, 2), 2),
            "high_month": PRESTIGE_MONTH, "ratio_to_expected": rnd(PRESTIGE_MONTH / e, 2),
            "high_month_sds": rnd((PRESTIGE_MONTH - e) / sd, 2)}


def dashboard(c, s):
    mi = pct(MI_PREMIUM / PLAN_PREMIUM - 1)
    fin = pct(FINANCE_PREMIUM / PLAN_PREMIUM - 1)
    plan_new = rnd(2100 / 12, 0)
    new = pct(NEW_POLICIES / plan_new - 1)
    lr_plan = 60.5
    prestige_z = rnd((4 - s["expected"]) / s["sd"], 2)
    tiles = [
        {"key": "premium", "label": "Written premium", "value": MI_PREMIUM, "plan": PLAN_PREMIUM, "change_pct": mi, "rag": rag_pct(mi, TOLERANCE_PCT, RED_PCT)},
        {"key": "pif", "label": "Policies in force", "value": 8500, "plan": 8500, "change_pct": 0.0, "rag": "green"},
        {"key": "new", "label": "New policies", "value": NEW_POLICIES, "plan": plan_new, "change_pct": new, "rag": rag_pct(new, TOLERANCE_PCT, RED_PCT)},
        {"key": "young", "label": "Young-driver claims", "value": c["high_month"], "plan": c["expected"], "sds": c["high_month_sds"], "rag": rag_sd(c["high_month_sds"])},
        {"key": "prestige", "label": "Prestige claims", "value": 4, "plan": s["expected"], "sds": prestige_z, "rag": rag_sd(prestige_z)},
        {"key": "lr", "label": "Loss ratio, year to date", "value": LR_YTD, "plan": lr_plan, "change_pts": rnd(LR_YTD - lr_plan, 1), "rag": rag_pct(LR_YTD - lr_plan, TOLERANCE_PTS, RED_PTS)},
    ]
    return {"tiles": tiles, "tolerance_pct": TOLERANCE_PCT, "red_pct": RED_PCT,
            "tolerance_pts": TOLERANCE_PTS, "red_pts": RED_PTS,
            "plan_premium": PLAN_PREMIUM, "mi_premium": MI_PREMIUM, "finance_premium": FINANCE_PREMIUM,
            "gap": FINANCE_PREMIUM - MI_PREMIUM, "mi_change_pct": mi, "finance_change_pct": fin,
            "restated_rag": rag_pct(fin, TOLERANCE_PCT, RED_PCT), "january_premium": JANUARY_PREMIUM}


def extra():
    c = chart()
    s = small_segment()
    return {"chart": c, "small": s, "dashboard": dashboard(c, s)}

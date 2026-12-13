"""tiny_book_model.py: the Tiny Book, the course's running example (one small motor book).

Four segments, one year of trading, amounts in neutral currency units. Source: the owner's
tiny_book.py (kept unchanged in source/). This module holds the book and its segment and book
economics; tiny_book_scenarios.py holds the situations built on it.

Rounding rule (course bible, rule 2): every figure handed to a scene is already rounded to the
precision it is shown at, and any figure derived on screen is computed from those rounded
numbers, so a learner who checks the arithmetic gets exactly the figure on screen.
"""
from decimal import Decimal, ROUND_HALF_UP

EXPENSE_RATIO = 0.30  # expenses and commission, as a share of premium

# Policies in force, average written premium, claim frequency, average claim cost.
SEGMENTS = {
    "young": {"name": "Young drivers", "pif": 1000, "prem": 1200, "freq": 0.20, "sev": 4000},
    "mature": {"name": "Mature drivers", "pif": 4000, "prem": 450, "freq": 0.08, "sev": 3200},
    "families": {"name": "Families", "pif": 3000, "prem": 550, "freq": 0.10, "sev": 3400},
    "prestige": {"name": "Prestige cars", "pif": 500, "prem": 1000, "freq": 0.09, "sev": 6000},
}


def rnd(value, places):
    """Round half away from zero (school rounding, not Python's banker's rounding)."""
    quantum = Decimal(1).scaleb(-places)
    out = Decimal(repr(value)).quantize(quantum, rounding=ROUND_HALF_UP)
    return int(out) if places <= 0 else float(out)


def pct(value, places=1):
    """A share (0.605) as a percentage rounded for display (60.5)."""
    return rnd(value * 100, places)


def segment_figures(seg):
    """One segment's economics; loss cost = frequency x average claim cost."""
    loss_cost = seg["freq"] * seg["sev"]
    loss_ratio = loss_cost / seg["prem"]
    return {
        "name": seg["name"], "pif": seg["pif"], "premium": seg["prem"],
        "frequency": seg["freq"], "severity": seg["sev"],
        "loss_cost": rnd(loss_cost, 0),
        "gwp": seg["pif"] * seg["prem"],
        "claims": rnd(seg["pif"] * loss_cost, 0),
        "claim_count": rnd(seg["pif"] * seg["freq"], 0),
        "loss_ratio_pct": pct(loss_ratio),
        "combined_ratio_pct": rnd(pct(loss_ratio) + pct(EXPENSE_RATIO), 1),
    }


def book_totals(segments):
    """Book totals as exact numbers (premium, claims, policies, claim count)."""
    gwp = sum(s["pif"] * s["prem"] for s in segments.values())
    claims = sum(s["pif"] * s["freq"] * s["sev"] for s in segments.values())
    pif = sum(s["pif"] for s in segments.values())
    count = sum(s["pif"] * s["freq"] for s in segments.values())
    return {"gwp": gwp, "claims": claims, "pif": pif, "claim_count": count}


def book_figures(segments=SEGMENTS):
    """The book as shown: totals and ratios rounded for display."""
    t = book_totals(segments)
    loss_ratio = t["claims"] / t["gwp"]
    return {
        "pif": t["pif"], "gwp": t["gwp"], "claims": rnd(t["claims"], 0),
        "claim_count": rnd(t["claim_count"], 0),
        "avg_premium": rnd(t["gwp"] / t["pif"], 2),
        "frequency": rnd(t["claim_count"] / t["pif"], 4),
        "loss_ratio_pct": pct(loss_ratio),
        "expense_ratio_pct": pct(EXPENSE_RATIO),
        "combined_ratio_pct": rnd(pct(loss_ratio) + pct(EXPENSE_RATIO), 1),
        "underwriting_result": rnd(t["gwp"] * (1 - EXPENSE_RATIO) - t["claims"], 0),
    }


def with_pif(segments, key, pif):
    """A copy of the book with one segment's policy count changed."""
    out = {k: dict(v) for k, v in segments.items()}
    out[key]["pif"] = pif
    return out


def tiny_book():
    """Every segment and the book, for the bible."""
    return {
        "expense_ratio_pct": pct(EXPENSE_RATIO),
        "segments": {k: segment_figures(v) for k, v in SEGMENTS.items()},
        "segment_order": list(SEGMENTS),
        "book": book_figures(),
    }

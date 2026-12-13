"""figures_ep07.py: Episode 7 (The Claims Floor). Claims by cover on the Tiny Book.

- covers: the 865 claims and 3,114,000 of claims split by cover (tiny_more shares 40/25/25/5/5),
  each with claim count, frequency per 100 policies and severity (claims / count, exact), plus a
  simulated annual trend in frequency and severity, the loss-cost trend built from the two
  rounded trends, and its contribution to the book (share x trend). Simulated, consistent with totals.
- book_trend: the book's claims trend (sum of contributions), the loss ratio if premium stands
  still, and the rate that would hold the loss ratio.
- slider / ten_percent: a severity trend on one cover moves the book's loss ratio by its share of claims.
- large_claim: one 2.5m bodily-injury claim (scenarios.reinsurance) against the steady trend.
- quarter: a simulated quarter whose severity jumped because of one large claim (decision 1).
- weather: a simulated month of daily claim counts with one storm day (decision 2).
- lever: a repair-network initiative on accidental damage.
Every derived figure shown is computed from the rounded figures shown beside it.
"""
from tiny_book_model import SEGMENTS, book_figures, book_totals, rnd
from tiny_book_more import COVER_SHARES, covers
from tiny_book_scenarios import reinsurance

# Simulated: claim count, and annual trend (%) in frequency and severity, by cover.
COUNTS = {"accidental_damage": 400, "tp_property": 300, "tp_injury": 50, "theft": 25, "windscreen": 90}
TRENDS = {"accidental_damage": (1, 6), "tp_property": (-2, 4), "tp_injury": (0, 8),
          "theft": (-4, 2), "windscreen": (3, 5)}
SLIDER_COVER = "tp_injury"
QUARTER = {"claims": 212, "last_severity": 3600, "others_severity": 3700, "large": 2500000}
# Claims a day over a month (simulated): a normal 2 to 3, then one storm day and its tail.
DAYS = [2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 41, 14, 6, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2]
LEVER_COVER, LEVER_CUT_PCT = "accidental_damage", 2


def cover_rows():
    book = book_figures()
    rows = []
    for row in covers()["rows"]:
        key = row["key"]
        n = COUNTS[key]
        f, s = TRENDS[key]
        lc = rnd(((1 + f / 100) * (1 + s / 100) - 1) * 100, 1)
        series = [rnd(100 * (1 + lc / 100) ** (q / 4), 1) for q in range(5)]
        rows.append({**row, "count": n, "frequency_per_100": rnd(n / book["pif"] * 100, 2),
                     "severity": rnd(row["claims"] / n, 0), "freq_trend_pct": f, "sev_trend_pct": s,
                     "loss_cost_trend_pct": lc, "series": series,
                     "contribution_pts": rnd(row["share_pct"] * lc / 100, 1)})
    return rows


def book_trend(rows, book):
    trend = rnd(sum(r["contribution_pts"] for r in rows), 1)
    lr_flat = rnd(book["loss_ratio_pct"] * (1 + trend / 100), 1)
    exact = sum(r["claims"] * (1 + r["loss_cost_trend_pct"] / 100) for r in rows)
    return {"trend_pct": trend, "loss_ratio_flat_pct": lr_flat, "rate_to_hold_pct": trend,
            "loss_ratio_with_rate_pct": rnd(lr_flat / (1 + trend / 100), 1),
            "exact_loss_ratio_flat_pct": rnd(exact / book["gwp"] * 100, 1)}


def ten_percent(rows, book):
    out = []
    for r in rows:
        change = rnd(r["share_pct"] * 10 / 100, 1)
        out.append({"key": r["key"], "name": r["name"], "share_pct": r["share_pct"], "claims_change_pct": change,
                    "loss_ratio_pct": rnd(book["loss_ratio_pct"] * (1 + change / 100), 1),
                    "extra_claims": rnd(r["claims"] * 0.10, 0)})
    return out


def slider(rows, book):
    cover = next(r for r in rows if r["key"] == SLIDER_COVER)
    share = cover["share_pct"]
    out = []
    for s in range(0, 21):
        change = rnd(share * s / 100, 2)
        out.append({"trend_pct": s, "claims_change_pct": change, "extra_claims": rnd(cover["claims"] * s / 100, 0),
                    "loss_ratio_pct": rnd(book["loss_ratio_pct"] * (1 + change / 100), 1)})
    return {"cover": SLIDER_COVER, "share_pct": share, "rows": out}


def large_claim(book):
    claim = reinsurance()["claim"]
    pts = rnd(claim / book["gwp"] * 100, 1)
    trend_lr = rnd(book["loss_ratio_pct"] * 1.025, 1)  # a 10% trend on bodily injury: claims +2.5%
    trend_pts = rnd(trend_lr - book["loss_ratio_pct"], 1)
    return {"claim": claim, "premium": book["gwp"], "points": pts,
            "loss_ratio_after_pct": rnd(book["loss_ratio_pct"] + pts, 1), "trend_points": trend_pts,
            "trend_loss_ratio_pct": trend_lr, "times": rnd(pts / trend_pts, 0)}


def quarter():
    q = QUARTER
    n = q["claims"]
    others = n - 1
    others_total = others * q["others_severity"]
    total = others_total + q["large"]
    shares = {k: rnd(s["pif"] * s["freq"] / book_totals(SEGMENTS)["claim_count"] * 100, 1) for k, s in SEGMENTS.items()}
    return {"claims": n, "last_total": n * q["last_severity"], "last_severity": q["last_severity"],
            "this_total": total, "this_severity": rnd(total / n, 0), "large": q["large"], "others": others,
            "others_total": others_total, "others_severity": q["others_severity"],
            "others_change_pct": rnd((q["others_severity"] / q["last_severity"] - 1) * 100, 1),
            "segment_share_pct": shares}


def weather():
    normal = [d for d in DAYS if d <= 3]
    return {"days": DAYS, "total": sum(DAYS), "storm_day": DAYS.index(max(DAYS)) + 1, "peak": max(DAYS),
            "normal_max": max(normal), "normal_min": min(normal)}


def lever(rows, book):
    r = next(x for x in rows if x["key"] == LEVER_COVER)
    change = rnd(r["share_pct"] * LEVER_CUT_PCT / 100, 1)
    return {"cover": LEVER_COVER, "cut_pct": LEVER_CUT_PCT, "claims_change_pct": -change,
            "loss_ratio_pct": rnd(book["loss_ratio_pct"] * (1 - change / 100), 1)}


def extra():
    book = book_figures()
    rows = cover_rows()
    return {"covers": rows, "claim_count": book["claim_count"], "severity": rnd(book["claims"] / book["claim_count"], 0),
            "book": book_trend(rows, book), "ten_percent": ten_percent(rows, book),
            "slider": slider(rows, book), "large_claim": large_claim(book), "quarter": quarter(),
            "weather": weather(), "lever": lever(rows, book)}

"""figures_ep06.py: Episode 6 (The Mixing Room). Mix and segmentation on the Tiny Book.

- blend: each segment before and after the mix shift (young drivers 1,000 -> 1,500): its
  share of premium and its own loss ratio, which does not move; the book's loss ratio as the
  premium-weighted average of the segments' (60.5% -> 61.1%).
- slider: the book loss ratio for young-driver policies from 500 to 2,000.
- pvm: premium 5,150,000 -> 6,210,000 (mix shift plus 8% rate) split exactly into volume,
  mix and price; and the underwriting result 491,000 -> 511,000 split into volume and mix.
- map: a profitability map, segment x channel (simulated, defined here), reconciling to each
  segment's claims, the two channels' renewal invitations (tiny_more) and the book totals.
- selection: signs of adverse selection in new business after a young-driver price cut
  (simulated).
Every derived figure shown is computed from the rounded figures shown beside it.
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, book_totals, rnd, segment_figures, with_pif
from tiny_book_more import channels
from tiny_book_scenarios import RATE, YOUNG_GROWTH, mix_shift

# Policies and loss cost per policy by segment and channel (direct, price-comparison sites).
MAP = {
    "young": {"direct": (250, 680), "pcw": (750, 840)},
    "mature": {"direct": (2400, 240), "pcw": (1600, 280)},
    "families": {"direct": (1400, 320), "pcw": (1600, 357.5)},
    "prestige": {"direct": (200, 480), "pcw": (300, 580)},
}
NEW_BUSINESS_YOUNG_SHARE = [14, 15, 14, 22, 27, 31]  # % of new business by month; price cut in month 4
PRICE_CUT_MONTH = 4
EARLY_FREQUENCY = {"book": 0.20, "new_since_cut": 0.24}
THIN_CLAIMS = 30  # fewer expected claims than this: a thin cell (structural rule of thumb)


def blend():
    ms = mix_shift()
    before, after = book_figures(), book_figures(with_pif(SEGMENTS, "young", YOUNG_GROWTH))
    rows = []
    for key, seg in SEGMENTS.items():
        s0 = segment_figures(seg)
        s1 = segment_figures(dict(seg, pif=YOUNG_GROWTH) if key == "young" else seg)
        rows.append({"key": key, "name": s0["name"], "pif_before": s0["pif"], "pif_after": s1["pif"],
                     "premium_before": s0["gwp"], "premium_after": s1["gwp"],
                     "claims_before": s0["claims"], "claims_after": s1["claims"],
                     "loss_ratio_pct": s0["loss_ratio_pct"], "loss_ratio_after_pct": s1["loss_ratio_pct"],
                     "share_before_pct": rnd(s0["gwp"] / before["gwp"] * 100, 1),
                     "share_after_pct": rnd(s1["gwp"] / after["gwp"] * 100, 1)})
    weighted = lambda col: rnd(sum(r[col] * r["loss_ratio_pct"] for r in rows) / 100, 1)
    return {"rows": rows, "before": before, "after": after,
            "weighted_before_pct": weighted("share_before_pct"), "weighted_after_pct": weighted("share_after_pct"),
            "rise_pts": rnd(after["loss_ratio_pct"] - before["loss_ratio_pct"], 1),
            "avg_premium_change_pct": ms["avg_premium_change_pct"], "avg_premium_factor": ms["avg_premium_factor"]}


def slider():
    rows = []
    for young in range(500, 2001, 100):
        b = book_figures(with_pif(SEGMENTS, "young", young))
        segs = with_pif(SEGMENTS, "young", young)
        shares = [rnd(v["pif"] * v["prem"] / b["gwp"] * 100, 1) for v in segs.values()]
        rows.append({"young_pif": young, "loss_ratio_pct": b["loss_ratio_pct"], "avg_premium": b["avg_premium"],
                     "young_share_pct": shares[0], "shares_pct": shares})
    return {"rows": rows, "young_loss_ratio_pct": segment_figures(SEGMENTS["young"])["loss_ratio_pct"]}


def pvm():
    before, after = book_figures(), book_figures(with_pif(SEGMENTS, "young", YOUNG_GROWTH))
    pif_change = after["pif"] - before["pif"]
    volume = rnd(before["gwp"] * pif_change / before["pif"], 0)
    mix = after["gwp"] - before["gwp"] - volume
    price = rnd(after["gwp"] * RATE, 0)
    final = after["gwp"] + price
    res_volume = rnd(before["underwriting_result"] * pif_change / before["pif"], 0)
    res_mix = after["underwriting_result"] - before["underwriting_result"] - res_volume
    return {"premium": {"before": before["gwp"], "after_mix": after["gwp"], "after": final,
                        "pif_before": before["pif"], "pif_after": after["pif"], "pif_change": pif_change,
                        "volume": volume, "mix": mix, "price": price, "rate_pct": rnd(RATE * 100, 0),
                        "total": final - before["gwp"]},
            "result": {"before": before["underwriting_result"], "after": after["underwriting_result"],
                       "volume": res_volume, "mix": res_mix,
                       "total": after["underwriting_result"] - before["underwriting_result"],
                       "costs_after": rnd(after["gwp"] * EXPENSE_RATIO, 0), "claims_after": after["claims"],
                       "premium_after": after["gwp"],
                       "young_left_per_policy": rnd(SEGMENTS["young"]["prem"] * (1 - EXPENSE_RATIO)
                                                    - SEGMENTS["young"]["freq"] * SEGMENTS["young"]["sev"], 2),
                       "book_left_per_policy": rnd(before["underwriting_result"] / before["pif"], 2)},
            "growth": {"pif_pct": rnd(pif_change / before["pif"] * 100, 1),
                       "premium_pct": rnd((after["gwp"] - before["gwp"]) / before["gwp"] * 100, 1),
                       "result_pct": rnd((after["underwriting_result"] - before["underwriting_result"])
                                         / before["underwriting_result"] * 100, 1)}}


def profit_map():
    ch = channels()
    cells, totals = [], {c: {"pif": 0, "premium": 0, "claims": 0} for c in ch["order"]}
    for key, by in MAP.items():
        seg = SEGMENTS[key]
        for c in ch["order"]:
            pif, loss_cost = by[c]
            premium, claims = pif * seg["prem"], rnd(pif * loss_cost, 0)
            cells.append({"segment": key, "name": seg["name"], "channel": c, "pif": pif,
                          "premium": premium, "claims": claims, "loss_ratio_pct": rnd(claims / premium * 100, 1),
                          "expected_claims": rnd(pif * seg["freq"], 0)})
            for k, v in (("pif", pif), ("premium", premium), ("claims", claims)):
                totals[c][k] += v
    for c in ch["order"]:
        totals[c]["loss_ratio_pct"] = rnd(totals[c]["claims"] / totals[c]["premium"] * 100, 1)
        totals[c]["name"] = ch[c]["name"]
    for cell in cells:
        cell["thin"] = cell["expected_claims"] < THIN_CLAIMS
    hottest = max(cells, key=lambda x: x["loss_ratio_pct"])
    coolest_credible = min((x for x in cells if not x["thin"]), key=lambda x: x["loss_ratio_pct"])
    coolest = min(cells, key=lambda x: x["loss_ratio_pct"])
    return {"cells": cells, "channels": totals, "order": ch["order"], "thin_claims": THIN_CLAIMS,
            "hottest": [hottest["segment"], hottest["channel"]],
            "coolest": [coolest["segment"], coolest["channel"]],
            "grow": [coolest_credible["segment"], coolest_credible["channel"]]}


def selection():
    return {"months": [{"month": m + 1, "young_share_pct": s} for m, s in enumerate(NEW_BUSINESS_YOUNG_SHARE)],
            "cut_month": PRICE_CUT_MONTH, "before_pct": NEW_BUSINESS_YOUNG_SHARE[PRICE_CUT_MONTH - 2],
            "after_pct": NEW_BUSINESS_YOUNG_SHARE[-1], "frequency": EARLY_FREQUENCY}


def extra():
    return {"blend": blend(), "slider": slider(), "pvm": pvm(), "map": profit_map(), "selection": selection(),
            "book_check": book_totals(SEGMENTS)["claims"]}

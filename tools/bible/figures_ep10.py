"""figures_ep10.py: Episode 10 (The Partners' Room). Distribution and partners.

Channels: acquisition cost per sale (tiny_book_more) on top of the Ep 2 running costs (commission
12 + other 18 = 30), so a channel's first-year combined ratio is loss ratio + 30 + acquisition cost
as a share of the average premium; retention gives a customer's expected years; the margin per
policy over those years against the acquisition cost is the marketing return.
Partner: an affinity scheme with its own stated figures; its break-even commission is
100 - loss ratio - other expenses; the 3-points-for-20%-more-volume ask is worked in full.
Profit share bases, a three-partner scorecard and a delegated-authority audit follow.
Every derived figure is computed from the rounded figures shown beside it.
"""
from figures_ep02 import COMMISSION_PCT, OTHER_EXPENSE_PCT
from tiny_book_model import book_figures, pct, rnd
from tiny_book_more import channels

# The affinity scheme (a partner's own stated figures).
SCHEME = {"policies": 2000, "avg_premium": 520, "loss_ratio_pct": 62, "commission_pct": 15}
ASK_POINTS, ASK_VOLUME_PCT = 3, 20
SHARE_PCT, PAID_SHARE_PCT, VOLUME_BONUS_PCT = 20, 70, 3
# Three partners: key, name, kind, policies, average premium, loss ratio %, commission %.
PARTNERS = [("a", "Partner A", "affinity scheme", 2000, 520, 62, 15),
            ("b", "Partner B", "broker", 4000, 500, 70, 15),
            ("c", "Partner C", "broker", 800, 560, 56, 12)]
AUDIT_SAMPLE = 50
AUDIT_OUTSIDE = {"a": 2, "b": 9, "c": 0}
UNDERPRICE_PCT = 12


def result_for(premium, lr, commission, other=OTHER_EXPENSE_PCT):
    """A partner's result: premium less claims, commission and other expenses (each rounded)."""
    claims, comm, oth = rnd(premium * lr / 100, 0), rnd(premium * commission / 100, 0), rnd(premium * other / 100, 0)
    return {"premium": premium, "claims": claims, "commission": comm, "other": oth,
            "result": premium - claims - comm - oth,
            "combined_pct": rnd(lr + commission + other, 1), "margin_pct": rnd(100 - lr - commission - other, 1)}


def channel_rows(book):
    ch = channels()
    prem, lr = book["avg_premium"], book["loss_ratio_pct"]
    margin_pct = rnd(100 - lr - COMMISSION_PCT - OTHER_EXPENSE_PCT, 1)
    margin = rnd(prem * margin_pct / 100, 0)
    rows = {}
    for key in ch["order"]:
        c = ch[key]
        acq_pct = pct(c["cost_per_sale"] / prem)
        years = rnd(100 / (100 - c["retention_pct"]), 1)
        lifetime = rnd(margin * years, 0)
        rows[key] = {"name": c["name"], "quotes": c["quotes"], "sales": c["sales"],
                     "conversion_pct": c["conversion_pct"], "retention_pct": c["retention_pct"],
                     "cost_per_sale": c["cost_per_sale"], "acquisition_total": c["acquisition_total"],
                     "acquisition_pct": acq_pct, "combined_pct": rnd(lr + COMMISSION_PCT + OTHER_EXPENSE_PCT + acq_pct, 1),
                     "first_year_left": margin - c["cost_per_sale"], "years": years,
                     "lifetime_margin": lifetime, "lifetime_net": lifetime - c["cost_per_sale"],
                     "payback_years": rnd(c["cost_per_sale"] / margin, 1)}
    spend = sum(rows[k]["acquisition_total"] for k in ch["order"])
    sales = sum(rows[k]["sales"] for k in ch["order"])
    life_margin = sum(rows[k]["sales"] * rows[k]["lifetime_margin"] for k in ch["order"])
    return {"order": ch["order"], "rows": rows, "avg_premium": prem, "loss_ratio_pct": lr,
            "running_costs_pct": COMMISSION_PCT + OTHER_EXPENSE_PCT, "margin_pct": margin_pct, "margin": margin,
            "spend": spend, "sales": sales, "new_premium": rnd(sales * prem, 0), "lifetime_margin_total": life_margin,
            "lifetime_net_total": life_margin - spend, "return_per_unit": rnd(life_margin / spend, 1)}


def scheme_figures():
    s = SCHEME
    premium = s["policies"] * s["avg_premium"]
    now = result_for(premium, s["loss_ratio_pct"], s["commission_pct"])
    be = 100 - s["loss_ratio_pct"] - OTHER_EXPENSE_PCT
    new_comm = s["commission_pct"] + ASK_POINTS
    pol2 = rnd(s["policies"] * (100 + ASK_VOLUME_PCT) / 100, 0)
    ask = result_for(pol2 * s["avg_premium"], s["loss_ratio_pct"], new_comm)
    extra_old = rnd(premium * ASK_POINTS / 100, 0)
    extra_prem = ask["premium"] - premium
    new_profit = rnd(extra_prem * ask["margin_pct"] / 100, 0)
    max_margin = rnd(now["result"] / ask["premium"] * 100, 1)
    max_comm = rnd(100 - s["loss_ratio_pct"] - OTHER_EXPENSE_PCT - max_margin, 1)
    keep = result_for(ask["premium"], s["loss_ratio_pct"], max_comm)
    need_premium = rnd(now["result"] / (ask["margin_pct"] / 100), 0)
    slider = [{"commission_pct": c, "result": result_for(premium, s["loss_ratio_pct"], c)["result"]} for c in range(12, 25)]
    return {"policies": s["policies"], "avg_premium": s["avg_premium"], "loss_ratio_pct": s["loss_ratio_pct"],
            "commission_pct": s["commission_pct"], "other_pct": OTHER_EXPENSE_PCT, "now": now,
            "break_even_commission_pct": be, "headroom_pts": be - s["commission_pct"],
            "ask_points": ASK_POINTS, "ask_volume_pct": ASK_VOLUME_PCT, "new_commission_pct": new_comm,
            "new_policies": pol2, "ask": ask, "result_change": ask["result"] - now["result"],
            "extra_commission_old": extra_old, "extra_premium": extra_prem, "new_business_profit": new_profit,
            "max_margin_pct": max_margin, "max_commission_pct": max_comm, "extra_points_ok": rnd(max_comm - s["commission_pct"], 1),
            "keep": keep, "need_premium": need_premium, "need_policies": rnd(need_premium / s["avg_premium"], 0),
            "need_volume_pct": rnd((need_premium / premium - 1) * 100, 0), "slider": slider}


def profit_share(sc):
    now = sc["now"]
    paid = rnd(now["claims"] * PAID_SHARE_PCT / 100, 0)
    paid_profit = now["premium"] - paid - now["commission"] - now["other"]
    bonus = rnd(now["premium"] * VOLUME_BONUS_PCT / 100, 0)
    return {"share_pct": SHARE_PCT, "paid_share_pct": PAID_SHARE_PCT, "volume_bonus_pct": VOLUME_BONUS_PCT,
            "incurred": now["claims"], "paid": paid, "unpaid": now["claims"] - paid,
            "profit_incurred": now["result"], "profit_paid_basis": paid_profit,
            "share_incurred": rnd(now["result"] * SHARE_PCT / 100, 0), "share_paid": rnd(paid_profit * SHARE_PCT / 100, 0),
            "bonus": bonus, "left_incurred": now["result"] - rnd(now["result"] * SHARE_PCT / 100, 0),
            "left_paid": now["result"] - rnd(paid_profit * SHARE_PCT / 100, 0), "left_bonus": now["result"] - bonus,
            "paid_loss_ratio_pct": pct(paid / now["premium"])}


def scorecard():
    rows = []
    for key, name, kind, pol, prem, lr, comm in PARTNERS:
        r = result_for(pol * prem, lr, comm)
        out = rnd(AUDIT_OUTSIDE[key] / AUDIT_SAMPLE * 100, 0)
        rows.append({"key": key, "name": name, "kind": kind, "policies": pol, "avg_premium": prem, "loss_ratio_pct": lr,
                     "commission_pct": comm, "break_even_commission_pct": 100 - lr - OTHER_EXPENSE_PCT,
                     "audit_outside": AUDIT_OUTSIDE[key], "audit_outside_pct": out, **r})
    by_volume = [r["key"] for r in sorted(rows, key=lambda r: -r["premium"])]
    by_result = [r["key"] for r in sorted(rows, key=lambda r: -r["result"])]
    return {"rows": rows, "by_volume": by_volume, "by_result": by_result,
            "total_result": sum(r["result"] for r in rows), "audit_sample": AUDIT_SAMPLE}


def authority(card):
    b = next(r for r in card["rows"] if r["key"] == "b")
    pol = rnd(b["policies"] * b["audit_outside_pct"] / 100, 0)
    short = rnd(b["avg_premium"] * UNDERPRICE_PCT / 100, 0)
    return {"partner": b["name"], "sample": AUDIT_SAMPLE, "outside": b["audit_outside"], "outside_pct": b["audit_outside_pct"],
            "underprice_pct": UNDERPRICE_PCT, "policies": b["policies"], "policies_outside": pol,
            "short_each": short, "premium_short": pol * short, "result": b["result"]}


def extra():
    book = book_figures()
    sc = scheme_figures()
    card = scorecard()
    return {"channels": channel_rows(book), "scheme": sc, "profit_share": profit_share(sc),
            "scorecard": card, "authority": authority(card)}

"""figures_ep04.py: Episode 4 (The Funnel). The Tiny Book's volume funnel (requests, declines,
referrals, quotes, sales; renewal invitations, renewals, lapses), an illustrative mid-term
cancellation count, the two channels (tiny_book_more), a comparison-site results page for one
young driver before and after two rivals cut 5% (illustrative prices), the elasticity slider's
stops from -5% to +5% with the margin on new business at each, simulated monthly quotes for
seasonality, and the week whose quotes fell 15%.
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, pct, rnd
from tiny_book_more import channels
from tiny_book_scenarios import elasticity, funnel

DECLINED, REFERRED = 3000, 1000          # quote requests declined, and referred to an underwriter
MID_TERM_CANCELLED = 170                 # illustrative: policies cancelled before their year ends
OUR_PRICE = 1200                          # one young driver's quote (the young-driver average premium)
RIVALS = [("Rival A", 1180), ("Rival B", 1215), ("Rival C", 1240), ("Rival D", 1260), ("Rival E", 1300)]
CUTTERS = ("Rival C", "Rival D")          # each lowers its price by 5%
RANK_BY_DAY = [2, 2, 2, 3, 4, 4, 4]       # simulated: your rank, Monday to Sunday
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
MONTHLY_QUOTES = [5800, 5400, 7000, 5600, 5500, 5400, 5300, 5200, 7300, 6000, 5700, 5800]   # simulated
USUAL_WEEK, THIS_WEEK, MARKET_INDEX = 1400, 1190, 85
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
CLICK_SHARE = [35, 25, 17, 12, 7, 4]      # simulated: share of clicks by rank position 1 to 6 (sums to 100)


def funnel_figures():
    f = funnel()
    requests = f["quotes"] + DECLINED + REFERRED
    after = f["pif_next"] - MID_TERM_CANCELLED
    return {**f, "requests": requests, "declined": DECLINED, "referred": REFERRED,
            "lapsed": f["invited"] - f["renewed"], "mid_term": MID_TERM_CANCELLED,
            "pif_after_mid_term": after, "after_mid_term_change_pct": pct(after / f["invited"] - 1)}


def ranking(rows):
    ordered = sorted(rows, key=lambda r: r[1])
    return [{"name": n, "price": p, "rank": i + 1} for i, (n, p) in enumerate(ordered)]


def comparison_site():
    before = RIVALS + [("You", OUR_PRICE)]
    after = [(n, rnd(p * 0.95, 0) if n in CUTTERS else p) for n, p in before]
    b, a = ranking(before), ranking(after)
    rank = lambda rows: next(r["rank"] for r in rows if r["name"] == "You")  # noqa: E731
    return {"our_price": OUR_PRICE, "cut_pct": 5, "cutters": list(CUTTERS), "before": b, "after": a,
            "rank_before": rank(b), "rank_after": rank(a), "rank_by_day": RANK_BY_DAY,
            "days": DAYS, "gap_to_first": OUR_PRICE - min(p for _, p in after),
            "click_share": CLICK_SHARE, "share_before": CLICK_SHARE[rank(b) - 1],
            "share_after": CLICK_SHARE[rank(a) - 1], **first_place(a)}


def first_place(after):
    """The highest whole price that puts us first, and what it does to the young-driver margin."""
    young = SEGMENTS["young"]
    loss_cost = rnd(young["freq"] * young["sev"], 0)
    leader = min(r["price"] for r in after if r["name"] != "You")
    price = leader - 1
    costs = rnd(price * EXPENSE_RATIO, 0)
    now_costs = rnd(OUR_PRICE * EXPENSE_RATIO, 0)
    return {"leader_price": leader, "first_price": price, "first_cut": OUR_PRICE - price,
            "first_cut_pct": pct((OUR_PRICE - price) / OUR_PRICE), "loss_cost": loss_cost,
            "margin_now": OUR_PRICE - now_costs - loss_cost, "costs_now": now_costs,
            "costs_first": costs, "margin_first": price - costs - loss_cost}


def slider():
    e = elasticity()
    base_conv, quotes = e["base_conversion_pct"], funnel()["quotes"]
    avg = book_figures()["avg_premium"]
    loss_cost = rnd(book_figures()["claims"] / book_figures()["pif"], 2)
    stops = []
    for change in range(-5, 6):
        factor = rnd((1 + change / 100) ** e["elasticity"], 3)
        conv = rnd(base_conv * factor, 2)
        sales = rnd(quotes * conv / 100, 0)
        price = rnd(avg * (1 + change / 100), 2)
        after_costs = rnd(price * (1 - EXPENSE_RATIO), 2)
        margin = rnd(after_costs - loss_cost, 2)
        stops.append({"change_pct": change, "factor": factor, "conversion_pct": conv, "sales": sales,
                      "price": price, "after_costs": after_costs, "margin_per_policy": margin,
                      "margin": rnd(sales * margin, 0)})
    by = {s["change_pct"]: s for s in stops}
    return {"elasticity": e["elasticity"], "cube_down": rnd(0.95 ** 3, 4), "cube_up": rnd(1.05 ** 3, 4),
            "base_conversion_pct": base_conv, "quotes": quotes,
            "avg_premium": avg, "loss_cost": loss_cost, "stops": stops,
            "extra_sales_at_cut": by[-5]["sales"] - by[0]["sales"],
            "margin_lost_at_cut": by[0]["margin"] - by[-5]["margin"]}


def young_cut():
    """A 5% cut in the thinnest segment: more sales, each of them losing money."""
    young = SEGMENTS["young"]
    loss_cost = rnd(young["freq"] * young["sev"], 0)
    price = rnd(OUR_PRICE * 0.95, 0)
    costs = rnd(price * EXPENSE_RATIO, 0)
    factor = elasticity()["moves"][0]["factor"]
    now_costs = rnd(OUR_PRICE * EXPENSE_RATIO, 0)
    margin_now = OUR_PRICE - now_costs - loss_cost
    margin = price - costs - loss_cost
    sales_now = 1000
    sales = rnd(sales_now * factor, 0)
    return {"price": price, "costs": costs, "loss_cost": loss_cost, "factor": factor, "margin": margin,
            "margin_now": margin_now, "sales_now": sales_now, "sales": sales,
            "extra_pct": rnd((factor - 1) * 100, 1), "total_now": sales_now * margin_now,
            "total": sales * margin}


def seasonality():
    total = sum(MONTHLY_QUOTES)
    return {"months": MONTHS, "quotes": MONTHLY_QUOTES, "total": total, "peaks": ["Mar", "Sep"],
            "apr_vs_mar_pct": pct(MONTHLY_QUOTES[3] / MONTHLY_QUOTES[2] - 1)}


def week():
    return {"quote_rate_pct": pct(funnel()["quotes"] / (funnel()["quotes"] + DECLINED + REFERRED)),
            "usual": USUAL_WEEK, "this_week": THIS_WEEK, "change_pct": pct(THIS_WEEK / USUAL_WEEK - 1),
            "market_index": MARKET_INDEX, "market_change_pct": pct(MARKET_INDEX / 100 - 1),
            "rank": RANKING_RANK, "conversion_pct": funnel()["conversion_pct"]}


RANKING_RANK = 2


def extra():
    return {"funnel": funnel_figures(), "channels": channels(), "site": comparison_site(),
            "slider": slider(), "young_cut": young_cut(), "seasonality": seasonality(), "week": week()}

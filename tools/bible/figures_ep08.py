"""figures_ep08.py: Episode 8 (The Window). Market and competitors.

A rival cuts young-driver prices 5%. Per young-driver policy (premium 1,200, loss cost 800,
running costs 30% of premium): the margin now, the margin after matching, the margin given up;
the same for following half way (2.5%). Break-even volume: the sales needed, per 100 sales we
would make by holding, to keep the holding margin. The elasticity of -3 (scenarios.elasticity,
episode 4) says what volume each option actually brings, relative to holding.

Also, all illustrative and labelled so on screen: a comparison-site ranking for one sample young
driver (five prices), market average premiums by segment for the relative price index, a market
share and a quote share, and a simulated monthly market index for young drivers.
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, pct, rnd, segment_figures
from tiny_book_more import channels
from tiny_book_scenarios import elasticity

CUT = 0.05          # the rival's cut
HALF = 0.025        # following half way
HOLD_SALES = 100    # sales per 100 we would make by holding (the yardstick)

# One sample young driver on a comparison site: the price each insurer quotes.
RANKING = [("us", "Us", 1200), ("a", "Rival A", 1220), ("b", "Rival B", 1185),
           ("c", "Rival C", 1260), ("d", "Rival D", 1310)]

# Illustrative market average premiums by segment (what the market charges similar customers).
MARKET_AVG = {"young": 1150, "mature": 465, "families": 540, "prestige": 1050}

MARKET_PREMIUM = 515_000_000   # illustrative: all private-car premium in the market
SITE_SEARCHES = 1_200_000      # illustrative: customer searches on the comparison sites a year

# Simulated market index for young drivers, January = 100 (the rival cuts in July).
MARKET_INDEX = [100.0, 100.4, 100.9, 101.1, 100.8, 100.6, 98.2, 97.5]
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]


def option(premium, loss_cost, cut, hold_margin, factor):
    price = rnd(premium * (1 - cut), 0)
    costs = rnd(price * EXPENSE_RATIO, 0)
    margin = price - loss_cost - costs
    out = {"cut_pct": pct(cut, 1), "price": price, "costs": costs, "margin": margin,
           "given_up": hold_margin - margin, "factor": factor,
           "sales": rnd(HOLD_SALES * factor, 1),
           "loss_ratio_pct": pct(loss_cost / price)}
    out["combined_ratio_pct"] = rnd(out["loss_ratio_pct"] + pct(EXPENSE_RATIO), 1)
    out["total_margin"] = rnd(out["sales"] * margin, 0)
    if margin > 0:
        need = rnd(HOLD_SALES * hold_margin / margin, 1)
        out["breakeven_sales"] = need
        out["breakeven_gain_pct"] = rnd(need - HOLD_SALES, 1)
    else:
        out["breakeven_sales"] = None
        out["breakeven_gain_pct"] = None
    out["predicted_gain_pct"] = rnd(out["sales"] - HOLD_SALES, 1)
    return out


def matching():
    young = segment_figures(SEGMENTS["young"])
    prem, lc = young["premium"], young["loss_cost"]
    costs = rnd(prem * EXPENSE_RATIO, 0)
    margin = prem - lc - costs
    el = elasticity()
    match_factor = el["moves"][0]["factor"]                # -5%: 1.166 (episode 4)
    half_factor = rnd((1 - HALF) ** el["elasticity"], 3)   # -2.5%: 1.079
    hold = {"price": prem, "costs": costs, "margin": margin, "sales": HOLD_SALES,
            "total_margin": HOLD_SALES * margin, "loss_ratio_pct": young["loss_ratio_pct"],
            "combined_ratio_pct": young["combined_ratio_pct"]}
    return {"premium": prem, "loss_cost": lc, "costs": costs, "margin": margin,
            "margin_pct": pct(margin / prem, 2), "elasticity": el["elasticity"],
            "base_conversion_pct": el["base_conversion_pct"],
            "match_conversion_pct": el["moves"][0]["conversion_pct"],
            "keep_share_pct": pct(1 - EXPENSE_RATIO, 0),
            "hold": hold, "match": option(prem, lc, CUT, margin, match_factor),
            "half": option(prem, lc, HALF, margin, half_factor)}


def ranking():
    before = sorted(RANKING, key=lambda r: r[2])
    cut_price = rnd(dict((k, p) for k, _, p in RANKING)["a"] * (1 - CUT), 0)
    after = [(k, n, cut_price if k == "a" else p) for k, n, p in RANKING]
    m = matching()
    rows = []
    for k, n, p in RANKING:
        rows.append({"key": k, "name": n, "before": p, "after": cut_price if k == "a" else p})

    def rank(prices, key):
        return sorted(prices, key=lambda r: r[2]).index(next(r for r in prices if r[0] == key)) + 1

    def with_us(price):
        return [(k, n, price if k == "us" else p) for k, n, p in after]
    return {"rows": rows, "cutter": "a", "cutter_after": cut_price,
            "rank_before": rank(before, "us"), "rank_after": rank(after, "us"),
            "rank_half": rank(with_us(m["half"]["price"]), "us"),
            "rank_match": rank(with_us(m["match"]["price"]), "us")}


def steps():
    """Our own cut from 0% to 5% in half points: price, margin, rank and volume (live ranking)."""
    m, r = matching(), ranking()
    others = [(row["key"], row["after"]) for row in r["rows"] if row["key"] != "us"]
    out = []
    for i in range(11):
        cut = i / 200
        factor = rnd((1 - cut) ** m["elasticity"], 3)
        o = option(m["premium"], m["loss_cost"], cut, m["margin"], factor)
        rank = 1 + sum(1 for _, p in others if p < o["price"])
        out.append({"cut_pct": o["cut_pct"], "price": o["price"], "margin": o["margin"],
                    "factor": factor, "sales": o["sales"], "total_margin": o["total_margin"],
                    "rank": rank})
    return out


def position():
    rows, weighted = [], 0
    book = book_figures()
    for key, seg in SEGMENTS.items():
        s = segment_figures(seg)
        index = rnd(s["premium"] / MARKET_AVG[key] * 100, 1)
        rows.append({"key": key, "name": s["name"], "ours": s["premium"], "market": MARKET_AVG[key],
                     "index": index, "gap_pct": rnd(index - 100, 1)})
    return {"rows": rows, "book_premium": book["gwp"]}


def shares():
    book = book_figures()
    pcw = channels()["pcw"]
    return {"our_premium": book["gwp"], "market_premium": MARKET_PREMIUM,
            "market_share_pct": pct(book["gwp"] / MARKET_PREMIUM, 1),
            "our_quotes": pcw["quotes"], "site_searches": SITE_SEARCHES,
            "quote_share_pct": pct(pcw["quotes"] / SITE_SEARCHES, 1)}


def market_index():
    return {"months": MONTHS, "values": MARKET_INDEX, "start": MARKET_INDEX[0],
            "peak": max(MARKET_INDEX), "latest": MARKET_INDEX[-1],
            "fall_from_june_pct": rnd(MARKET_INDEX[-1] / MARKET_INDEX[5] * 100 - 100, 1)}


def extra():
    return {"matching": matching(), "ranking": ranking(), "steps": steps(), "position": position(),
            "shares": shares(), "market_index": market_index()}

"""figures_ep14.py: Episode 14 (The Vault). Reinsurance, capital and risk appetite on the Tiny
Book. Every assumption is stated here, labelled as an illustration in the scenes:

- excess of loss 1m xs 1m (scenarios.reinsurance), a second layer 3m xs 2m, two more claims;
- a periodic payment order behind the 2.5m claim (lump sum + equal annual payments, no indexing);
- a 30% quota share with a reinsurance commission equal to the book's 30% cost ratio;
- the excess-of-loss price (2% of premium) and its expected recoveries;
- capital per 100 of premium (60 for young drivers, 35 for the rest) and return on capital,
  before tax and investment income, for the Tiny Book and after the mix shift;
- a hail event in one region (concentration and accumulation) and an event cover;
- the offer to raise the retention to 1.5m (layer 0.5m xs 1.5m).
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, pct, rnd, segment_figures, with_pif
from tiny_book_scenarios import YOUNG_GROWTH, reinsurance


def layer(claim, retention, limit):
    """What a layer `limit xs retention` pays on one claim."""
    return min(max(claim - retention, 0), limit)


def claims_through_layer():
    base = reinsurance()
    rows = []
    for claim in (1_400_000, 600_000):
        rec = layer(claim, base["retention"], base["limit"])
        rows.append({"claim": claim, "recovery": rec, "net": claim - rec})
    return {"rows": rows, "total_claims": sum(r["claim"] for r in rows),
            "total_recovery": sum(r["recovery"] for r in rows), "total_net": sum(r["net"] for r in rows)}


def tower():
    """The 2.5m claim with a second layer 3m xs 2m stacked above the first."""
    base = reinsurance()
    second_ret, second_lim = 2_000_000, 3_000_000
    rec2 = layer(base["claim"], second_ret, second_lim)
    return {"second_retention": second_ret, "second_limit": second_lim, "second_recovery": rec2,
            "total_recovery": base["recovery"] + rec2, "net": base["claim"] - base["recovery"] - rec2}


def ppo():
    """An illustrative periodic payment order: a lump sum plus equal yearly payments."""
    lump, yearly, years = 1_000_000, 50_000, 30
    return {"lump_sum": lump, "yearly": yearly, "years": years, "payments": yearly * years,
            "total": lump + yearly * years}


def quota_share():
    """30% quota share with a reinsurance commission of 30% of the premium ceded."""
    share, commission_rate = 0.30, EXPENSE_RATIO
    book = book_figures()
    costs = rnd(book["gwp"] * EXPENSE_RATIO, 0)
    ceded_prem = rnd(book["gwp"] * share, 0)
    ceded_claims = rnd(book["claims"] * share, 0)
    commission = rnd(ceded_prem * commission_rate, 0)
    net_prem, net_claims, net_costs = book["gwp"] - ceded_prem, book["claims"] - ceded_claims, costs - commission
    gross_result = book["gwp"] - costs - book["claims"]
    return {"share_pct": pct(share, 0), "commission_pct": pct(commission_rate, 0),
            "gross_premium": book["gwp"], "gross_claims": book["claims"], "gross_costs": costs,
            "gross_result": gross_result, "ceded_premium": ceded_prem, "ceded_claims": ceded_claims,
            "commission": commission, "net_premium": net_prem, "net_claims": net_claims,
            "net_costs": net_costs, "net_result": net_prem - net_claims - net_costs,
            "ceded_result": gross_result - (net_prem - net_claims - net_costs),
            "kept_pct": pct(1 - share, 0)}


def xl_cost():
    """The excess-of-loss layer's price and its expected recoveries (illustrative)."""
    book = book_figures()
    price_rate, expected_recoveries = 0.02, 60_000
    price = rnd(book["gwp"] * price_rate, 0)
    gross_result = book["gwp"] - rnd(book["gwp"] * EXPENSE_RATIO, 0) - book["claims"]
    net_cost = price - expected_recoveries
    return {"price": price, "price_pct": pct(price / book["gwp"]), "expected_recoveries": expected_recoveries,
            "net_cost": net_cost, "net_cost_pct": pct(net_cost / book["gwp"]),
            "gross_result": gross_result, "net_result": gross_result - net_cost}


CAPITAL_PER_100 = {"young": 60, "mature": 35, "families": 35, "prestige": 35}


def capital_case(segments):
    rows = []
    for key, seg in segments.items():
        s = segment_figures(seg)
        rows.append({"key": key, "name": s["name"], "premium": s["gwp"], "per_100": CAPITAL_PER_100[key],
                     "capital": s["gwp"] * CAPITAL_PER_100[key] // 100})
    book = book_figures(segments)
    capital = sum(r["capital"] for r in rows)
    result = book["underwriting_result"]
    return {"rows": rows, "capital": capital, "result": result, "premium": book["gwp"],
            "roc_pct": pct(result / capital)}


def capital():
    before = capital_case(SEGMENTS)
    after = capital_case(with_pif(SEGMENTS, "young", YOUNG_GROWTH))
    return {"before": before, "after": after, "young_pif_after": YOUNG_GROWTH,
            "result_change": after["result"] - before["result"],
            "capital_change": after["capital"] - before["capital"]}


def hail_case(region_pif, book_pif, damage_rate, avg_claim, cover_ret, cover_lim):
    count = rnd(region_pif * damage_rate, 0)
    gross = count * avg_claim
    rec = layer(gross, cover_ret, cover_lim)
    return {"region_pif": region_pif, "book_pif": book_pif, "share_pct": pct(region_pif / book_pif),
            "claims": count, "gross": gross, "recovery": rec, "net": gross - rec}


def hail():
    """A hailstorm in one region: many small claims at once (illustrative assumptions)."""
    book_pif = book_figures()["pif"]
    damage_rate, avg_claim, cover_ret, cover_lim = 0.10, 2_500, 250_000, 250_000
    region, extra = 2_000, 1_000
    return {"damage_pct": pct(damage_rate, 0), "avg_claim": avg_claim, "cover_retention": cover_ret,
            "cover_limit": cover_lim, "region_limit_pct": 25, "event_limit": 300_000,
            "claim_limit": 1_500_000, "extra_pif": extra,
            "now": hail_case(region, book_pif, damage_rate, avg_claim, cover_ret, cover_lim),
            "grown": hail_case(region + extra, book_pif + extra, damage_rate, avg_claim, cover_ret, cover_lim)}


def retention_offer():
    """Raise the retention to 1.5m (layer 0.5m xs 1.5m, same top at 2m) to save premium."""
    base, cost = reinsurance(), xl_cost()
    new_ret, new_lim, new_price, new_expected = 1_500_000, 500_000, 63_000, 30_000
    big = base["claim"]
    new_rec = layer(big, new_ret, new_lim)
    saving = cost["price"] - new_price
    extra_kept = cost["expected_recoveries"] - new_expected
    return {"retention": new_ret, "limit": new_lim, "price": new_price, "old_price": cost["price"],
            "saving": saving, "expected_recoveries": new_expected,
            "old_expected_recoveries": cost["expected_recoveries"], "extra_expected_kept": extra_kept,
            "average_gain": saving - extra_kept, "big_recovery": new_rec, "big_net": big - new_rec,
            "big_extra_kept": base["recovery"] - new_rec,
            "bad_year_change": saving - (base["recovery"] - new_rec)}


def extra():
    return {"claims": claims_through_layer(), "tower": tower(), "ppo": ppo(),
            "quota_share": quota_share(), "xl_cost": xl_cost(), "capital": capital(),
            "hail": hail(), "retention_offer": retention_offer()}

"""figures_ep16.py: Episode 16 (The Horizon). New figures for the structural-change scenes and the
"repair tickets"; everything else the tickets show is reused from the Tiny Book, the scenarios and
the earlier episodes' keys. Simulated figures are labelled "Illustration" on screen.

- pay-as-you-drive: a young driver's 1,200 split into a fixed part and a price per kilometre, and
  what happens when only the low-mileage half moves to it;
- volume: what the 500 extra young-driver policies of the mix shift earn, set against the capital
  they need (premium, claims and capital come from the mix-shift scenario and Episode 14);
- rules: a loading set when it brought a group to a 70% loss ratio, never reviewed while claims
  inflate 10% a year;
- partner: customer value (Episode 13's formula) for customers who leave sooner;
- renewal: what the cap rule would take from 7-year customers (Episode 15's tenure table).
"""
from tiny_book_model import SEGMENTS, rnd, pct, segment_figures
from tiny_book_scenarios import mix_shift, customer_value, INFLATION
import figures_ep14
import figures_ep15

FIXED = 600
PER_KM = 0.06
BASE_KM = 10000
LOW_KM, HIGH_KM = 5000, 15000


def payd_premium(km):
    return rnd(FIXED + PER_KM * km, 2)


def payd():
    young = segment_figures(SEGMENTS["young"])
    flat = young["premium"]
    low, high = payd_premium(LOW_KM), payd_premium(HIGH_KM)
    avg_after = rnd((low + flat) / 2, 2)
    return {"fixed": FIXED, "per_km": PER_KM, "base_km": BASE_KM, "base_premium": payd_premium(BASE_KM),
            "flat": flat, "low_km": LOW_KM, "high_km": HIGH_KM, "low_premium": low, "high_premium": high,
            "avg_flat": rnd((low + high) / 2, 2), "avg_after": avg_after, "drop": flat - avg_after,
            "drop_pct": pct(avg_after / flat - 1), "loss_cost": young["loss_cost"],
            "lr_before_pct": young["loss_ratio_pct"], "lr_after_pct": pct(young["loss_cost"] / avg_after),
            "rows": [{"km": km, "premium": payd_premium(km)} for km in range(2000, 20001, 1000)]}


def volume():
    ms = mix_shift()
    b, a = ms["before"], ms["after"]
    cap = figures_ep14.capital()
    prem, claims = a["gwp"] - b["gwp"], a["claims"] - b["claims"]
    costs = rnd(prem * 0.30, 0)
    result = prem - claims - costs
    return {"extra_pif": a["pif"] - b["pif"], "extra_premium": prem, "extra_claims": claims, "extra_costs": costs,
            "extra_result": result, "result_per_policy": rnd(result / (a["pif"] - b["pif"]), 0),
            "margin_pct": pct(result / prem), "premium_change_pct": pct(prem / b["gwp"]),
            "extra_capital": cap["capital_change"], "roc_extra_pct": pct(result / cap["capital_change"]),
            "roc_book_pct": cap["before"]["roc_pct"], "roc_after_pct": cap["after"]["roc_pct"]}


def rules():
    base_lr, loading = 77.0, 10
    premium = 100 + loading
    claims, rows = base_lr, []
    for year in range(3):
        if year:
            claims = rnd(claims * (1 + INFLATION), 1)
        lr = pct(claims / premium)
        rows.append({"year": year, "claims": claims, "loss_ratio_pct": lr, "combined_pct": rnd(lr + 30, 1)})
    return {"base_lr_pct": base_lr, "loading_pct": loading, "premium": premium, "inflation_pct": pct(INFLATION, 0),
            "rows": rows}


def partner():
    cv = customer_value()
    typical = cv["cases"][0]
    retention = 0.70
    years = rnd(1 / (1 - retention), 2)
    stream = rnd(cv["margin"] / (1 - retention), 0)
    sales = 1000
    return {"fee": cv["acquisition_cost"], "margin": cv["margin"], "retention_pct": pct(retention, 0), "expected_years": years,
            "margin_stream": stream, "value": stream - cv["acquisition_cost"], "typical_value": typical["value"],
            "typical_retention_pct": typical["retention_pct"], "sales": sales,
            "fees_paid": sales * cv["acquisition_cost"], "value_total": sales * (stream - cv["acquisition_cost"]),
            "typical_total": sales * typical["value"], "shortfall": sales * (typical["value"] - (stream - cv["acquisition_cost"]))}


def renewal():
    t7 = figures_ep15.tenure_table()["rows"][3]
    book = figures_ep15.tenure_table()
    cost = t7["pif"] * t7["gap"]
    return {"pif": t7["pif"], "gap": t7["gap"], "cap_cost": cost, "cap_cost_pct": pct(cost / book["gwp"])}


def extra():
    return {"payd": payd(), "volume": volume(), "rules": rules(), "partner": partner(), "renewal": renewal()}

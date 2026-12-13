"""figures_lab.py: figures for The Lab's four build-from-scratch exercises (key "lab").

1. MI pack: a month's KPIs (scenarios.plan_vs_actual) and a simulated year of young-driver claim
   counts checked against control limits (scenarios.noise).
2. Premium bridge: 5,150,000 to 6,210,000 split exactly into volume, mix and rate.
3. Action assessment: +5% on families with elasticity -3 on new business (stated assumptions).
4. Next year's plan: policies from the funnel, +8% rate, +10% claims inflation, mix unchanged.
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_totals, pct, rnd, with_pif
from tiny_book_scenarios import RATE, INFLATION, YOUNG_GROWTH, funnel, noise

LAB_MONTHS = [14, 19, 17, 12, 21, 16, 25, 15, 18, 13, 30, 17]  # simulated young-driver claims


def lab_mi():
    n = noise()
    rows = []
    for i, count in enumerate(LAB_MONTHS, 1):
        z = rnd((count - n["expected"]) / n["sd"], 2)
        status = "red" if abs(z) > 3 else ("amber" if abs(z) > 2 else "green")
        rows.append({"month": i, "claims": count, "sds": z, "status": status})
    return {"months": rows, "expected": n["expected"], "sd": n["sd"],
            "upper_2sd": n["upper_2sd"], "upper_3sd": n["upper_3sd"],
            "lower_2sd": rnd(n["expected"] - 2 * n["sd"], 2)}


def lab_bridge():
    t0 = book_totals(SEGMENTS)
    mixed = book_totals(with_pif(SEGMENTS, "young", YOUNG_GROWTH))
    gwp0, pif0, pif1 = t0["gwp"], t0["pif"], mixed["pif"]
    gwp1 = rnd(mixed["gwp"] * (1 + RATE), 0)
    volume = rnd((pif1 - pif0) * gwp0 / pif0, 0)
    mix = rnd(mixed["gwp"] - pif1 * gwp0 / pif0, 0)
    rate = gwp1 - mixed["gwp"]
    return {"gwp0": gwp0, "gwp_mixed": mixed["gwp"], "gwp1": gwp1, "pif0": pif0, "pif1": pif1,
            "change": gwp1 - gwp0, "volume": volume, "mix": mix, "rate": rate}


def lab_action():
    fam = SEGMENTS["families"]
    new0, ren = 900, fam["pif"] - 900
    factor = rnd(1.05 ** -3, 3)
    new1 = rnd(new0 * factor, 0)
    prem1 = rnd(fam["prem"] * 1.05, 2)
    loss_cost = rnd(fam["freq"] * fam["sev"], 0)

    def result(pif, prem):
        gwp = rnd(pif * prem, 0)
        claims = pif * loss_cost
        costs = rnd(gwp * EXPENSE_RATIO, 0)
        return {"pif": pif, "premium": prem, "gwp": gwp, "claims": claims, "costs": costs,
                "left": gwp - costs - claims, "loss_ratio_pct": pct(claims / gwp)}
    before, after = result(fam["pif"], fam["prem"]), result(ren + new1, prem1)
    return {"new_before": new0, "renewals": ren, "factor": factor, "new_after": new1,
            "loss_cost": loss_cost, "before": before, "after": after,
            "left_change": after["left"] - before["left"]}


def lab_plan():
    t = book_totals(SEGMENTS)
    f = funnel()
    avg = rnd(t["gwp"] / t["pif"] * (1 + RATE), 2)
    lc = rnd(t["claims"] / t["pif"] * (1 + INFLATION), 2)
    pif = f["pif_next"]
    gwp = rnd(pif * avg, 0)
    claims = rnd(pif * lc, 0)
    costs = rnd(gwp * EXPENSE_RATIO, 0)
    return {"pif": pif, "avg_premium": avg, "loss_cost": lc, "gwp": gwp, "claims": claims,
            "costs": costs, "result": gwp - costs - claims, "loss_ratio_pct": pct(claims / gwp),
            "avg_now": rnd(t["gwp"] / t["pif"], 2), "loss_cost_now": rnd(t["claims"] / t["pif"], 2)}


def lab():
    return {"mi": lab_mi(), "bridge": lab_bridge(), "action": lab_action(), "plan": lab_plan()}

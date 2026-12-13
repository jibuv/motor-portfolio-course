"""figures_ep12.py: Episode 12 (The Planning Table). Next year's plan for the Tiny Book built from
policies x average premium and loss cost x exposure, using the funnel (scenarios.funnel) and the
rate-adequacy assumptions (8% rate earning 4% in year 1, 10% claims inflation); a scenario table
(inflation shock, price war, weather year) and a sensitivity line for the inflation assumption;
this year's month against plan (scenarios.plan_vs_actual) bridged bar by bar, with the loss-ratio
effect split into price, mix and claims variances; and the year so far with a reforecast.
Every derived figure is computed from the rounded figures shown beside it.

Stated assumptions (shown in the episode):
- Exposure = average policies in force = (start + end) / 2, start 8,500, end from the funnel.
- Mix unchanged; premium per vehicle-year = 605.88 x earned rate factor (1.04 in year 1).
- Loss cost per vehicle-year = this year's 3,114,000 / 8,500 = 366.35, x claims inflation.
- Expenses and commission 30% of premium.
- Scenarios: inflation shock 15% (not 10%); price war: rate held at 0% to keep volume;
  weather year: one storm adds 150,000 of claims.
- The month's 3.5 loss-ratio points split (pricing and claims analysis): rate 1.0 below plan,
  mix 0.5 towards young drivers, claims 2.0.
"""
from tiny_book_model import EXPENSE_RATIO, book_figures, rnd
from tiny_book_scenarios import earned_rate, funnel, plan_vs_actual, rate_adequacy


def plan_line(inflation_pct=None, earned_factor=None, end_policies=None, extra_claims=0):
    """One version of next year's plan; defaults are the base plan."""
    book = book_figures()
    f = funnel()
    ra = rate_adequacy()
    infl = ra["inflation_factor"] if inflation_pct is None else rnd(1 + inflation_pct / 100, 2)
    earned = ra["earned_factor_y1"] if earned_factor is None else earned_factor
    end = f["pif_next"] if end_policies is None else end_policies
    exposure = rnd((book["pif"] + end) / 2, 0)
    loss_cost_now = rnd(book["claims"] / book["pif"], 2)
    prem_vy = rnd(book["avg_premium"] * earned, 2)
    cost_vy = rnd(loss_cost_now * infl, 2)
    premium = rnd(exposure * prem_vy, 0)
    claims = rnd(exposure * cost_vy, 0) + extra_claims
    costs = rnd(premium * EXPENSE_RATIO, 0)
    return {"start": book["pif"], "renewals": f["renewed"], "sales": f["sales"], "end": end,
            "exposure": exposure, "avg_premium_now": book["avg_premium"], "earned_factor": earned,
            "premium_vy": prem_vy, "loss_cost_now": loss_cost_now, "inflation_factor": infl,
            "loss_cost_vy": cost_vy, "premium": premium, "claims": claims, "extra_claims": extra_claims,
            "costs": costs, "loss_ratio_pct": rnd(claims / premium * 100, 1),
            "result": premium - costs - claims}


SHOCK_INFLATION_PCT = 15
STORM_CLAIMS = 150000
OPTIMISTIC_INFLATION_PCT = 6


def scenario_table():
    base = plan_line()
    rows = [("Base plan", base, {}),
            ("Inflation shock", plan_line(inflation_pct=SHOCK_INFLATION_PCT), {"inflation_pct": SHOCK_INFLATION_PCT}),
            ("Price war", plan_line(earned_factor=1.0), {"rate_pct": 0}),
            ("Weather year", plan_line(extra_claims=STORM_CLAIMS), {"storm": STORM_CLAIMS})]
    return [{"name": n, **change, "loss_ratio_pct": p["loss_ratio_pct"], "result": p["result"],
             "change": p["result"] - base["result"], "claims": p["claims"], "premium": p["premium"],
             "loss_cost_vy": p["loss_cost_vy"], "premium_vy": p["premium_vy"],
             "inflation_factor": p["inflation_factor"]} for n, p, change in rows]


def sensitivity():
    """The plan's result for claims inflation from 6% to 16%, and the cost of one point."""
    rows = [{"inflation_pct": i, **{k: plan_line(inflation_pct=i)[k] for k in ("loss_cost_vy", "claims", "loss_ratio_pct", "result")}}
            for i in range(6, 17)]
    base = plan_line()
    per_point = rnd(base["exposure"] * base["loss_cost_now"] / 100, 0)
    return {"rows": rows, "per_point": per_point}


def month_bridge():
    """This year's month: plan to actual, with the loss-ratio effect split three ways."""
    m = plan_vs_actual()
    margin_pct = rnd(100 - m["plan_lr_pct"] - EXPENSE_RATIO * 100, 1)
    split = {"price": 1.0, "mix": 0.5, "claims": 2.0}
    parts = {k: rnd(-m["actual_gwp"] * v / 100, 0) for k, v in split.items()}
    bars = [("Plan", m["plan_result"], "total"), ("Volume", m["volume_effect"], "step"),
            ("Price", parts["price"], "step"), ("Mix", parts["mix"], "step"),
            ("Claims", parts["claims"], "step"), ("Actual", m["actual_result"], "total")]
    return {**m, "plan_margin_pct": margin_pct, "split_pts": split, "parts": parts,
            "bars": [{"label": a, "value": b, "kind": c} for a, b, c in bars]}


def year_so_far():
    """Plan 34,400 a month; months 1-6 on plan, 7-9 at the actual month; the reforecast."""
    m = plan_vs_actual()
    months = [m["plan_result"]] * 6 + [m["actual_result"]] * 3
    plan_year = m["plan_result"] * 12
    ytd = sum(months)
    plan_ytd = m["plan_result"] * 9
    reforecast = ytd + m["actual_result"] * 3
    return {"months": months, "plan_month": m["plan_result"], "plan_year": plan_year, "ytd": ytd,
            "plan_ytd": plan_ytd, "ytd_gap": ytd - plan_ytd, "reforecast": reforecast,
            "reforecast_gap": reforecast - plan_year,
            "claims_months": [month_bridge()["parts"]["claims"]] * 3}


def extra():
    base = plan_line()
    this_year = book_figures()
    return {"plan": base, "this_year_result": this_year["underwriting_result"],
            "this_year_lr_pct": this_year["loss_ratio_pct"],
            "earned_rate_pct": earned_rate()["year1_pct"], "inflation_pct": rate_adequacy()["inflation_pct"],
            "rate_lr1_pct": rate_adequacy()["lr1_pct"],
            "scenarios": scenario_table(), "sensitivity": sensitivity(),
            "bridge": month_bridge(), "year": year_so_far(),
            "optimistic_inflation_pct": OPTIMISTIC_INFLATION_PCT}

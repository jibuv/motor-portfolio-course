"""figures_ep09.py: Episode 9 (The Gate). Underwriting appetite, rules and fraud.

A proposed decline rule removes 3% of quotes whose risks run at a 110% loss ratio. Stated basis
for the Tiny Book (shown on screen and in More info):
  - the rule had applied all year, so 3% of the book's policies and premium would have been
    declined (in every segment alike: 3% of each segment's policies and premium);
  - the declined business ran at a 110% loss ratio;
  - running costs stay at 30% of premium, so they fall with the premium (a second line shows the
    result if costs did not fall at all);
  - new business: 3% of the funnel's 70,000 quotes are declined, and those quotes would have
    converted like the rest, so 3% of the 2,100 sales are lost.
Also: the loading that would make the declined risks break even, and illustrative monitoring
figures (referrals, overrides, rule leakage) on the funnel's 70,000 quotes.
"""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, pct, rnd, segment_figures
from tiny_book_scenarios import funnel

SHARE = 0.03          # share of quotes (and so of policies and premium) the rule declines
RULE_LR = 1.10        # loss ratio of the declined business
REFERRED = 1400       # illustrative: quotes referred to an underwriter in the year
OVERRIDDEN = 840      # illustrative: referrals the underwriters accepted against the rule
LEAKED = 105          # illustrative: policies found later that the rule should have declined
SMALL_GAP_LR = 0.77   # illustrative: a group whose loss ratio a loading can repair


def rule():
    book = book_figures()
    rows = []
    for key, seg in SEGMENTS.items():
        s = segment_figures(seg)
        cut_pif = rnd(s["pif"] * SHARE, 0)
        cut_prem = cut_pif * s["premium"]
        cut_claims = rnd(cut_prem * RULE_LR, 0)
        left_prem = s["gwp"] - cut_prem
        left_claims = s["claims"] - cut_claims
        rows.append({"key": key, "name": s["name"], "pif": s["pif"], "premium": s["gwp"],
                     "claims": s["claims"], "lr_pct": s["loss_ratio_pct"],
                     "cut_pif": cut_pif, "cut_premium": cut_prem, "cut_claims": cut_claims,
                     "left_pif": s["pif"] - cut_pif, "left_premium": left_prem,
                     "left_claims": left_claims, "left_lr_pct": pct(left_claims / left_prem)})
    cut_pif = sum(r["cut_pif"] for r in rows)
    cut_prem = sum(r["cut_premium"] for r in rows)
    cut_claims = sum(r["cut_claims"] for r in rows)
    cut_costs = rnd(cut_prem * EXPENSE_RATIO, 0)
    left_prem = book["gwp"] - cut_prem
    left_claims = book["claims"] - cut_claims
    left_costs = rnd(left_prem * EXPENSE_RATIO, 0)
    before_costs = rnd(book["gwp"] * EXPENSE_RATIO, 0)
    left_lr = pct(left_claims / left_prem)
    result_after = left_prem - left_costs - left_claims
    result_fixed = left_prem - before_costs - left_claims
    return {"share_pct": pct(SHARE, 0), "rule_lr_pct": pct(RULE_LR, 0), "rows": rows,
            "pif": book["pif"], "premium": book["gwp"], "claims": book["claims"],
            "lr_pct": book["loss_ratio_pct"], "costs": before_costs,
            "result": book["underwriting_result"],
            "cut_pif": cut_pif, "cut_premium": cut_prem, "cut_claims": cut_claims,
            "cut_costs": cut_costs, "cut_result": cut_prem - cut_costs - cut_claims,
            "left_pif": book["pif"] - cut_pif, "left_premium": left_prem,
            "left_claims": left_claims, "left_costs": left_costs, "left_lr_pct": left_lr,
            "lr_change_pts": rnd(left_lr - book["loss_ratio_pct"], 1),
            "pif_change_pct": pct(-cut_pif / book["pif"]),
            "result_after": result_after, "result_gain": result_after - book["underwriting_result"],
            "result_fixed_costs": result_fixed,
            "gain_fixed_costs": result_fixed - book["underwriting_result"],
            "per_100_claims": pct(RULE_LR, 0), "per_100_costs": pct(EXPENSE_RATIO, 0),
            "per_100_result": rnd(100 - pct(RULE_LR, 0) - pct(EXPENSE_RATIO, 0), 0)}


def conversion():
    f = funnel()
    declined = rnd(f["quotes"] * SHARE, 0)
    lost = rnd(f["sales"] * SHARE, 0)
    sales = f["sales"] - lost
    return {"quotes": f["quotes"], "declined": declined, "sales_before": f["sales"],
            "lost_sales": lost, "sales_after": sales, "before_pct": f["conversion_pct"],
            "after_pct": pct(sales / f["quotes"]),
            "accepted_quotes": f["quotes"] - declined,
            "on_accepted_pct": pct(sales / (f["quotes"] - declined))}


def tools():
    target_lr = round(100 - pct(EXPENSE_RATIO, 0))  # break even: claims + 30 = 100
    big = rnd(pct(RULE_LR, 0) / target_lr, 3)
    small = rnd(pct(SMALL_GAP_LR, 0) / target_lr, 3)
    return {"target_lr_pct": target_lr, "rule_lr_pct": pct(RULE_LR, 0),
            "breakeven_factor": big, "breakeven_loading_pct": rnd((big - 1) * 100, 1),
            "gap_pts": pct(RULE_LR, 0) - target_lr,
            "small_lr_pct": pct(SMALL_GAP_LR, 0), "small_factor": small,
            "small_loading_pct": rnd((small - 1) * 100, 1)}


def monitoring():
    c = conversion()
    q = c["quotes"]
    return {"quotes": q, "declined": c["declined"], "decline_rate_pct": pct(c["declined"] / q),
            "referred": REFERRED, "referral_rate_pct": pct(REFERRED / q),
            "overridden": OVERRIDDEN, "override_rate_pct": pct(OVERRIDDEN / REFERRED, 0),
            "leaked": LEAKED, "should_decline": c["declined"] + LEAKED,
            "leakage_pct": pct(LEAKED / (c["declined"] + LEAKED))}


def extra():
    return {"rule": rule(), "conversion": conversion(), "tools": tools(), "monitoring": monitoring()}

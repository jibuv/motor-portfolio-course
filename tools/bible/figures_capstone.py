"""figures_capstone.py: the capstone year (key "capstone"). Six events in a simulated trading
year of the Tiny Book, each with a hidden cause the learner must diagnose:
  April   - one week of price-comparison sales collapses while quotes hold: a rating error.
  June    - loss ratio up; claim counts normal, accidental-damage severity up: claims inflation.
  August  - a rival cuts young-driver prices 5%: matching would push young drivers past 100%.
  October - one month of 26 young-driver claims: 2.29 sd, watch rather than act.
  Q3      - a prior-year reserve release flatters the calendar-year loss ratio.
  December - the rate needed against claims inflation, for the committee.
"""
from tiny_book_model import SEGMENTS, book_figures, pct, rnd, segment_figures
from tiny_book_scenarios import noise, rate_adequacy

CAP_RELEASE = 120000
CAP_RIVAL_CUT = 0.05
CAP_AD_SEVERITY = 0.07   # accidental-damage severity rise seen in June


def capstone():
    young = segment_figures(SEGMENTS["young"])
    book = book_figures()
    match_lr = rnd(young["loss_ratio_pct"] / (1 - CAP_RIVAL_CUT), 1)
    n = noise()
    count = 26
    ra = rate_adequacy()
    release_pts = rnd(CAP_RELEASE / book["gwp"] * 100, 1)
    ad_share = 40  # accidental damage share of claims (tiny_book_more COVER_SHARES)
    ad_effect_pts = rnd(book["loss_ratio_pct"] * ad_share / 100 * CAP_AD_SEVERITY, 1)
    return {
        "april": {"pcw_sales_normal": rnd(1400 / 52, 0), "pcw_sales_week": 4, "direct_sales_normal": rnd(700 / 52, 0)},
        "june": {"severity_pct": pct(CAP_AD_SEVERITY, 0), "ad_share_pct": ad_share, "lr_effect_pts": ad_effect_pts,
                 "lr_before": book["loss_ratio_pct"], "lr_after": rnd(book["loss_ratio_pct"] + ad_effect_pts, 1)},
        "august": {"cut_pct": pct(CAP_RIVAL_CUT, 0), "young_lr": young["loss_ratio_pct"], "match_lr": match_lr,
                   "match_cr": rnd(match_lr + 30, 1), "young_cr": young["combined_ratio_pct"]},
        "october": {"count": count, "november": 17, "expected": n["expected"], "sd": n["sd"],
                    "sds": rnd((count - n["expected"]) / n["sd"], 2)},
        "q3": {"release": CAP_RELEASE, "gwp": book["gwp"], "release_pts": release_pts,
               "accident_lr": ra["lr1_pct"], "calendar_lr": rnd(ra["lr1_pct"] - release_pts, 1)},
        "december": {"inflation_pct": ra["inflation_pct"], "rate_needed_pct": ra["rate_needed_pct"],
                     "rate_taken_pct": 8.0, "gap_pct": ra["gap_pct"], "lr2_pct": ra["lr2_pct"]},
    }

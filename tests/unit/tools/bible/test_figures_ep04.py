"""Episode 4 figures: the funnel reconciles, ranks and clicks line up, the slider's arithmetic
holds on the rounded numbers shown beside it."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep04  # noqa: E402
from tiny_book_model import pct, rnd  # noqa: E402


class TestEp04(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep04.extra()

    def test_funnel_parts_sum_and_rates_follow(self):
        f = self.f["funnel"]
        self.assertEqual(f["requests"], f["quotes"] + f["declined"] + f["referred"])
        self.assertEqual(f["conversion_pct"], pct(f["sales"] / f["quotes"]))
        self.assertEqual(f["invited"], f["renewed"] + f["lapsed"])
        self.assertEqual(f["retention_pct"] + f["lapse_pct"], 100)
        self.assertEqual(f["pif_next"], f["renewed"] + f["sales"])
        self.assertEqual(f["pif_change_pct"], pct(f["pif_next"] / f["invited"] - 1))
        self.assertEqual(f["standstill_sales"], f["lapsed"])
        self.assertEqual(f["standstill_conversion_pct"], pct(f["standstill_sales"] / f["quotes"]))
        self.assertEqual(f["pif_after_mid_term"], f["pif_next"] - f["mid_term"])
        self.assertEqual(f["after_mid_term_change_pct"], pct(f["pif_after_mid_term"] / f["invited"] - 1))
        self.assertEqual((f["conversion_pct"], f["retention_pct"], f["pif_next"], f["pif_change_pct"]), (3.0, 80.0, 8900, 4.7))

    def test_channels_add_to_the_funnel(self):
        c, f = self.f["channels"], self.f["funnel"]
        for key in ("quotes", "sales", "invited", "renewed"):
            self.assertEqual(c["direct"][key] + c["pcw"][key], f[key])
        self.assertEqual((c["direct"]["conversion_pct"], c["pcw"]["conversion_pct"]), (7.0, 2.33))
        self.assertEqual((c["direct"]["retention_pct"], c["pcw"]["retention_pct"]), (84.0, 76.0))

    def test_site_ranks_follow_prices(self):
        s = self.f["site"]
        for rows in (s["before"], s["after"]):
            self.assertEqual([r["rank"] for r in rows], list(range(1, 7)))
            self.assertEqual([r["price"] for r in rows], sorted(r["price"] for r in rows))
        by = {r["name"]: r["price"] for r in s["before"]}
        after = {r["name"]: r["price"] for r in s["after"]}
        for name in s["cutters"]:
            self.assertEqual(after[name], rnd(by[name] * 0.95, 0))
        self.assertEqual(after["You"], by["You"])
        self.assertEqual(next(r["rank"] for r in s["after"] if r["name"] == "You"), s["rank_after"])
        self.assertEqual((s["rank_before"], s["rank_after"]), (2, 4))
        self.assertEqual(s["rank_by_day"][0], s["rank_before"])
        self.assertEqual(s["rank_by_day"][-1], s["rank_after"])
        self.assertEqual(len(s["rank_by_day"]), len(s["days"]))

    def test_click_share_sums_and_first_place_cut(self):
        s = self.f["site"]
        self.assertEqual(sum(s["click_share"]), 100)
        self.assertEqual(s["share_before"], s["click_share"][s["rank_before"] - 1])
        self.assertEqual(s["share_after"], s["click_share"][s["rank_after"] - 1])
        self.assertEqual(s["gap_to_first"], s["our_price"] - s["leader_price"])
        self.assertEqual(s["first_cut"], s["our_price"] - s["first_price"])
        self.assertEqual(s["first_cut_pct"], pct(s["first_cut"] / s["our_price"]))
        self.assertEqual(s["costs_first"], rnd(s["first_price"] * 0.30, 0))
        self.assertEqual(s["margin_first"], s["first_price"] - s["costs_first"] - s["loss_cost"])
        self.assertEqual(s["margin_now"], s["our_price"] - s["costs_now"] - s["loss_cost"])
        self.assertLess(s["first_price"], s["leader_price"])

    def test_slider_stops_reconcile(self):
        sl = self.f["slider"]
        self.assertEqual(sl["cube_down"], rnd(0.95 ** 3, 4))
        self.assertEqual(rnd(1 / sl["cube_down"], 3), sl["stops"][0]["factor"])
        self.assertEqual(rnd(1 / sl["cube_up"], 3), sl["stops"][-1]["factor"])
        for s in sl["stops"]:
            self.assertEqual(s["factor"], rnd((1 + s["change_pct"] / 100) ** -3, 3))
            self.assertEqual(s["conversion_pct"], rnd(sl["base_conversion_pct"] * s["factor"], 2))
            self.assertEqual(s["sales"], rnd(sl["quotes"] * s["conversion_pct"] / 100, 0))
            self.assertEqual(s["after_costs"], rnd(s["price"] * 0.70, 2))
            self.assertEqual(s["margin_per_policy"], rnd(s["after_costs"] - sl["loss_cost"], 2))
            self.assertEqual(s["margin"], rnd(s["sales"] * s["margin_per_policy"], 0))
        by = {s["change_pct"]: s for s in sl["stops"]}
        self.assertEqual((by[-5]["conversion_pct"], by[5]["conversion_pct"], by[0]["sales"]), (3.5, 2.59, 2100))
        self.assertEqual(sl["extra_sales_at_cut"], by[-5]["sales"] - by[0]["sales"])
        self.assertEqual(sl["margin_lost_at_cut"], by[0]["margin"] - by[-5]["margin"])

    def test_young_cut_loses_money_per_sale(self):
        y = self.f["young_cut"]
        self.assertEqual(y["costs"], rnd(y["price"] * 0.30, 0))
        self.assertEqual(y["margin"], y["price"] - y["costs"] - y["loss_cost"])
        self.assertEqual(y["sales"], rnd(y["sales_now"] * y["factor"], 0))
        self.assertEqual(y["total_now"], y["sales_now"] * y["margin_now"])
        self.assertEqual(y["total"], y["sales"] * y["margin"])
        self.assertLess(y["margin"], 0)
        self.assertEqual(y["margin_now"], self.f["site"]["margin_now"])

    def test_seasonality_and_week(self):
        s, w, f = self.f["seasonality"], self.f["week"], self.f["funnel"]
        self.assertEqual(s["total"], f["quotes"])
        self.assertEqual(sum(s["quotes"]), s["total"])
        self.assertEqual(s["apr_vs_mar_pct"], pct(s["quotes"][3] / s["quotes"][2] - 1))
        self.assertEqual(w["change_pct"], pct(w["this_week"] / w["usual"] - 1))
        self.assertEqual(w["market_change_pct"], w["change_pct"])
        self.assertEqual(w["quote_rate_pct"], pct(f["quotes"] / f["requests"]))


if __name__ == "__main__":
    unittest.main()

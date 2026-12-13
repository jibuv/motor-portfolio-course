"""Episode 9 figures: the decline rule's effect reconciles with the Tiny Book."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep09  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp09(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep09.extra()
        self.r = self.f["rule"]

    def test_segments_sum_to_the_book(self):
        r = self.r
        for key in ("cut_pif", "cut_premium", "cut_claims", "left_premium", "left_claims"):
            self.assertEqual(sum(row[key] for row in r["rows"]), r[key], key)
        self.assertEqual(r["cut_pif"] + r["left_pif"], r["pif"])
        self.assertEqual(r["cut_premium"] + r["left_premium"], r["premium"])
        self.assertEqual(r["cut_claims"] + r["left_claims"], r["claims"])

    def test_declined_business_is_three_percent_at_110(self):
        r = self.r
        self.assertEqual(r["cut_premium"], rnd(r["premium"] * 0.03, 0))
        self.assertEqual(r["cut_claims"], rnd(r["cut_premium"] * 1.10, 0))
        self.assertEqual(r["cut_pif"], rnd(r["pif"] * 0.03, 0))
        for row in r["rows"]:
            self.assertEqual(row["left_lr_pct"], rnd(row["left_claims"] / row["left_premium"] * 100, 1))
            self.assertLess(row["left_lr_pct"], row["lr_pct"])

    def test_loss_ratio_and_result(self):
        r = self.r
        self.assertEqual(r["left_lr_pct"], rnd(r["left_claims"] / r["left_premium"] * 100, 1))
        self.assertEqual(r["lr_change_pts"], rnd(r["left_lr_pct"] - r["lr_pct"], 1))
        self.assertEqual(r["result_after"], r["left_premium"] - r["left_costs"] - r["left_claims"])
        self.assertEqual(r["result_gain"], -r["cut_result"])
        self.assertEqual(r["cut_result"], r["cut_premium"] - r["cut_costs"] - r["cut_claims"])
        self.assertEqual(r["result_fixed_costs"], r["left_premium"] - r["costs"] - r["left_claims"])
        self.assertEqual(r["result"], 491000)

    def test_conversion(self):
        c = self.f["conversion"]
        self.assertEqual(c["sales_after"], c["sales_before"] - c["lost_sales"])
        self.assertEqual(c["after_pct"], rnd(c["sales_after"] / c["quotes"] * 100, 1))
        self.assertEqual(c["declined"], rnd(c["quotes"] * 0.03, 0))

    def test_tools_and_monitoring(self):
        t = self.f["tools"]
        self.assertEqual(t["breakeven_factor"], rnd(t["rule_lr_pct"] / t["target_lr_pct"], 3))
        self.assertEqual(t["breakeven_loading_pct"], rnd((t["breakeven_factor"] - 1) * 100, 1))
        self.assertEqual(t["small_loading_pct"], rnd((t["small_factor"] - 1) * 100, 1))
        m = self.f["monitoring"]
        self.assertEqual(m["decline_rate_pct"], rnd(m["declined"] / m["quotes"] * 100, 1))
        self.assertEqual(m["referral_rate_pct"], rnd(m["referred"] / m["quotes"] * 100, 1))
        self.assertEqual(m["override_rate_pct"], rnd(m["overridden"] / m["referred"] * 100, 0))
        self.assertEqual(m["leakage_pct"], rnd(m["leaked"] / m["should_decline"] * 100, 1))


if __name__ == "__main__":
    unittest.main()

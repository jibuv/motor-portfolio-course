"""Episode 2 figures: every part sums to its total and every ratio is the arithmetic on the
rounded figures shown beside it."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep02  # noqa: E402
from tiny_book_model import pct, rnd  # noqa: E402


class TestEp02(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep02.extra()

    def test_written_and_earned(self):
        we = self.f["written_earned"]
        self.assertEqual(we["earned_in_year"] + we["unearned_year_end"], we["gwp"])
        self.assertEqual(we["steady_from_last_year"] + we["earned_in_year"], we["steady_earned"])
        self.assertEqual(we["july_earned"] + we["july_unearned"], we["policy_premium"])
        self.assertEqual(we["april_earned"], we["policy_premium"] * we["april_months"] / 12)
        fy = self.f["first_year"]
        self.assertEqual(fy["lr_on_written_pct"], pct(fy["claims"] / we["gwp"]))
        self.assertEqual(fy["lr_on_earned_pct"], pct(fy["claims"] / we["earned_in_year"]))

    def test_claims_split_sums(self):
        c = self.f["claims_split"]
        self.assertEqual(c["paid"] + c["case_reserves"] + c["ibnr"], c["total"])
        self.assertEqual(c["attritional"] + c["large"] + c["catastrophe"], c["total"])
        self.assertEqual(c["total"], 3114000)

    def test_pnl_reconciles(self):
        p = self.f["pnl"]
        self.assertEqual(p["commission"] + p["other_expenses"], p["costs"])
        self.assertEqual(p["costs"], 1545000)
        self.assertEqual(p["premium"] - p["claims"] - p["commission"] - p["other_expenses"], p["result"])
        self.assertEqual(p["result"], 491000)
        self.assertEqual(p["commission_pct"] + p["other_expense_pct"], 30)
        self.assertEqual(rnd(p["loss_ratio_pct"] + p["commission_ratio_pct"] + p["expense_ratio_pct"], 1),
                         p["combined_ratio_pct"])

    def test_per_policy(self):
        q = self.f["per_policy"]
        self.assertEqual(q["avg_claim"] * q["claim_count"], 3114000)
        self.assertEqual(q["loss_ratio_pct"], pct(q["loss_cost"] / q["avg_premium"]))

    def test_mix_is_a_weighted_average(self):
        m = self.f["mix"]
        self.assertAlmostEqual(sum(r["share_pct"] for r in m["rows"]), 100.0, places=6)
        self.assertEqual(sum(r["premium"] for r in m["rows"]), 5150000)
        self.assertEqual(m["weighted_combined_pct"], 90.5)

    def test_years(self):
        y = self.f["years"]
        self.assertEqual(y["last_booked"] - y["last_restated"], y["release"])
        self.assertEqual(y["this_ay_claims"] - y["release"], y["calendar_claims"])
        self.assertEqual(y["calendar_lr_pct"], pct(y["calendar_claims"] / y["premium"]))
        self.assertEqual(y["calendar_change_pts"], rnd(y["calendar_lr_pct"] - y["last_lr_pct"], 1))
        self.assertEqual(y["ay_change_pts"], rnd(y["this_ay_lr_pct"] - y["last_lr_pct"], 1))
        self.assertLess(y["calendar_change_pts"], 0)
        self.assertGreater(y["ay_change_pts"], 0)
        self.assertEqual(y["calendar_result"], 491000 + y["release"])
        self.assertEqual(rnd(y["ay_change_pts"] - y["release_pts"], 1), y["calendar_change_pts"])

    def test_gross_net(self):
        g = self.f["gross_net"]
        self.assertEqual(g["gross_premium"] - g["reinsurance_premium"], g["net_premium"])
        self.assertEqual(g["gross_claims"] - g["reinsurer_pays"], g["net_claims"])
        self.assertEqual(g["net_premium"] - g["net_claims"] - g["costs"], g["net_result"])
        self.assertEqual(g["gross_result"] - g["net_result"], g["reinsurance_cost"])
        self.assertEqual(g["net_lr_pct"], pct(g["net_claims"] / g["net_premium"]))


if __name__ == "__main__":
    unittest.main()

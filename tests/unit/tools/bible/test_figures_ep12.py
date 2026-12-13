"""Episode 12 figures: the plan is the arithmetic on its shown inputs and agrees with the rate-
adequacy loss ratio; scenarios and the sensitivity line reconcile; the month's bridge sums from
plan to actual; the year so far adds up."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep12  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp12(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep12.extra()

    def test_plan_is_its_arithmetic(self):
        p = self.f["plan"]
        self.assertEqual(p["end"], p["renewals"] + p["sales"])
        self.assertEqual(p["exposure"], rnd((p["start"] + p["end"]) / 2, 0))
        self.assertEqual(p["premium_vy"], rnd(p["avg_premium_now"] * p["earned_factor"], 2))
        self.assertEqual(p["loss_cost_vy"], rnd(p["loss_cost_now"] * p["inflation_factor"], 2))
        self.assertEqual(p["premium"], rnd(p["exposure"] * p["premium_vy"], 0))
        self.assertEqual(p["claims"], rnd(p["exposure"] * p["loss_cost_vy"], 0))
        self.assertEqual(p["costs"], rnd(p["premium"] * 0.3, 0))
        self.assertEqual(p["result"], p["premium"] - p["costs"] - p["claims"])
        self.assertEqual(p["loss_ratio_pct"], self.f["rate_lr1_pct"])

    def test_scenarios_and_sensitivity(self):
        base = self.f["scenarios"][0]
        for row in self.f["scenarios"]:
            self.assertEqual(row["change"], row["result"] - base["result"])
            self.assertEqual(row["loss_ratio_pct"], rnd(row["claims"] / row["premium"] * 100, 1))
        rows = {r["inflation_pct"]: r for r in self.f["sensitivity"]["rows"]}
        self.assertEqual(rows[10]["result"], base["result"])
        self.assertEqual(rows[15]["result"], self.f["scenarios"][1]["result"])
        steps = [rows[i]["result"] - rows[i + 1]["result"] for i in range(6, 16)]
        self.assertTrue(all(abs(s - self.f["sensitivity"]["per_point"]) <= 100 for s in steps))

    def test_bridge_sums(self):
        b = self.f["bridge"]
        self.assertEqual(b["volume_effect"], rnd(b["gwp_gap"] * b["plan_margin_pct"] / 100, 0))
        self.assertEqual(sum(b["parts"].values()), b["loss_ratio_effect"])
        self.assertEqual(rnd(sum(b["split_pts"].values()), 1), b["lr_gap_pts"])
        steps = [x["value"] for x in b["bars"] if x["kind"] == "step"]
        self.assertEqual(b["plan_result"] + sum(steps), b["actual_result"])
        self.assertEqual(b["shortfall"], b["actual_result"] - b["plan_result"])

    def test_year_so_far(self):
        y = self.f["year"]
        self.assertEqual(y["ytd"], sum(y["months"]))
        self.assertEqual(y["ytd_gap"], y["ytd"] - y["plan_ytd"])
        self.assertEqual(y["reforecast"], y["ytd"] + 3 * y["months"][-1])
        self.assertEqual(y["reforecast_gap"], y["reforecast"] - y["plan_year"])


if __name__ == "__main__":
    unittest.main()

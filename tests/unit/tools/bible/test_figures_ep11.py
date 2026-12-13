"""Episode 11 figures: the impact of +5% on young drivers reconciles (policies, premium, result,
book loss ratio), the lever panel agrees with it, and the price tests' standard errors are the
arithmetic on the rounded figures shown."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep11  # noqa: E402
from tiny_book_model import rnd  # noqa: E402
from tiny_book_scenarios import elasticity  # noqa: E402


class TestEp11(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep11.extra()

    def test_impact_reconciles(self):
        i = self.f["impact"]
        self.assertEqual(i["nb_factor"], elasticity()["moves"][1]["factor"])
        self.assertEqual(i["new_before"] + i["renewals_before"], 1000)
        self.assertEqual(i["new_after"], rnd(i["new_before"] * i["nb_factor"], 0))
        self.assertEqual(i["renewals_after"], rnd(i["renewals_before"] * i["ren_factor"], 0))
        self.assertEqual(i["policies"], i["new_after"] + i["renewals_after"])
        self.assertEqual(i["gwp"], rnd(i["policies"] * i["premium"], 0))
        self.assertEqual(i["claims"], i["policies"] * i["loss_cost"])
        self.assertEqual(i["result"], i["gwp"] - i["costs"] - i["claims"])
        self.assertEqual(i["base"]["result"], 40000)
        self.assertEqual(i["result_change"], i["result"] - i["base"]["result"])
        self.assertEqual(i["loss_ratio_pct"], rnd(i["loss_cost"] / i["premium"] * 100, 1))
        self.assertEqual(i["lr_change_pts"], rnd(i["loss_ratio_pct"] - i["base"]["loss_ratio_pct"], 1))
        self.assertEqual(i["book_gwp_after"], 5150000 + i["gwp_change"])
        self.assertEqual(i["book_claims_after"], 3114000 + i["claims_change"])
        self.assertEqual(i["book_lr_after_pct"], rnd(i["book_claims_after"] / i["book_gwp_after"] * 100, 1))
        self.assertEqual((i["policies"], i["gwp"], i["loss_ratio_pct"], i["result"]), (935, 1178100, 63.5, 76670))

    def test_panel_matches_the_worked_example(self):
        panel = {r["rate_pct"]: r for r in self.f["panel"]}
        self.assertEqual(sorted(panel), list(range(-5, 11)))
        self.assertEqual(panel[5]["result"], self.f["impact"]["result"])
        self.assertEqual(panel[0]["policies"], 1000)
        for r in panel.values():
            self.assertEqual(r["policies"], r["new_after"] + r["renewals_after"])
            self.assertEqual(r["result"], r["gwp"] - r["costs"] - r["claims"])

    def test_standard_errors_from_shown_figures(self):
        for key in ("small_test", "big_test"):
            t = self.f[key]
            self.assertEqual(t["gap_pts"], rnd(t["control_pct"] - t["treated_pct"], 2))
            self.assertEqual(t["se"], rnd(math.sqrt(t["control_se"] ** 2 + t["treated_se"] ** 2), 2))
            self.assertEqual(t["ses"], rnd(t["gap_pts"] / t["se"], 1))
        self.assertFalse(self.f["small_test"]["significant"])
        self.assertTrue(self.f["big_test"]["significant"])
        self.assertEqual(self.f["big_test"]["treated_pct"], self.f["predicted_conversion_pct"])

    def test_slip_and_above_plan(self):
        s = self.f["slip"]
        self.assertEqual(s["seen_new"], rnd(s["new_before"] * s["keyed_nb_factor"], 0))
        a = self.f["above_plan"]
        self.assertEqual(a["gap_pts"], rnd(a["actual_lr_pct"] - a["plan_lr_pct"], 1))
        self.assertEqual(a["gap_pts"], rnd(a["young_pts"] + a["other_pts"], 1))
        self.assertEqual(a["young_extra"], 1000 * (a["young_cost_now"] - a["young_cost_before"]))


if __name__ == "__main__":
    unittest.main()

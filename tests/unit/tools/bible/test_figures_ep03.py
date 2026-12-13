"""Episode 3 figures: control limits are the arithmetic on the rounded expected count and sd,
the simulated months sit inside the 2 sd band, and the dashboard's changes and RAG agree."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep03  # noqa: E402
from tiny_book_model import pct, rnd  # noqa: E402


class TestEp03(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep03.extra()

    def test_control_limits(self):
        c = self.f["chart"]
        self.assertEqual(c["expected"], rnd(c["policies_per_month"] * 0.20, 2))
        self.assertEqual(c["sd"], rnd(math.sqrt(c["expected"]), 2))
        self.assertEqual(c["two_sd"], rnd(2 * c["sd"], 2))
        self.assertEqual(c["upper_2sd"], rnd(c["expected"] + c["two_sd"], 2))
        self.assertEqual(c["lower_2sd"], rnd(c["expected"] - c["two_sd"], 2))
        self.assertEqual(c["upper_3sd"], rnd(c["expected"] + c["three_sd"], 2))
        self.assertEqual(c["lower_3sd"], rnd(c["expected"] - c["three_sd"], 2))
        self.assertEqual(c["excess"], rnd(25 - c["expected"], 2))
        self.assertEqual(c["high_month_sds"], rnd(c["excess"] / c["sd"], 2))
        self.assertTrue(c["upper_2sd"] < 25 < c["upper_3sd"])

    def test_simulated_series_is_noise(self):
        c = self.f["chart"]
        self.assertEqual(len(c["simulated"]), 12)
        for v in c["simulated"] + [c["next_month"]]:
            self.assertTrue(c["lower_2sd"] < v < c["upper_2sd"])
        self.assertEqual(len(c["months"]), 14)

    def test_small_segment(self):
        s = self.f["small"]
        self.assertEqual(s["expected"], rnd(s["policies_per_month"] * s["frequency"], 2))
        self.assertEqual(s["high_month_sds"], rnd((s["high_month"] - s["expected"]) / s["sd"], 2))

    def test_dashboard(self):
        d = self.f["dashboard"]
        self.assertEqual(d["finance_premium"] - d["mi_premium"], d["gap"])
        self.assertEqual(d["mi_change_pct"], pct(d["mi_premium"] / d["plan_premium"] - 1))
        self.assertEqual(d["finance_change_pct"], pct(d["finance_premium"] / d["plan_premium"] - 1))
        rag = {t["key"]: t["rag"] for t in d["tiles"]}
        self.assertEqual(rag["premium"], "amber")
        self.assertEqual(rag["young"], "amber")
        self.assertEqual(d["restated_rag"], "green")


if __name__ == "__main__":
    unittest.main()

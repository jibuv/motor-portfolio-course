"""Episode 16 figures: derived figures equal the arithmetic on the rounded numbers shown beside them."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep16  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp16(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep16.extra()

    def test_payd_prices_and_switch(self):
        p = self.f["payd"]
        self.assertEqual(p["base_premium"], p["flat"])
        self.assertEqual(p["fixed"] + p["per_km"] * p["base_km"], p["flat"])
        for r in p["rows"]:
            self.assertEqual(r["premium"], rnd(p["fixed"] + p["per_km"] * r["km"], 2))
        self.assertEqual(p["avg_flat"], p["flat"])
        self.assertEqual(p["avg_after"], (p["low_premium"] + p["flat"]) / 2)
        self.assertEqual(p["drop"], p["flat"] - p["avg_after"])
        self.assertEqual(p["drop_pct"], rnd((p["avg_after"] / p["flat"] - 1) * 100, 1))
        self.assertEqual(p["lr_after_pct"], rnd(p["loss_cost"] / p["avg_after"] * 100, 1))

    def test_volume_parts_sum(self):
        v = self.f["volume"]
        self.assertEqual(v["extra_result"], v["extra_premium"] - v["extra_claims"] - v["extra_costs"])
        self.assertEqual(v["extra_result"], v["extra_pif"] * v["result_per_policy"])
        self.assertEqual(v["roc_extra_pct"], rnd(v["extra_result"] / v["extra_capital"] * 100, 1))
        self.assertEqual(v["margin_pct"], rnd(v["extra_result"] / v["extra_premium"] * 100, 1))
        self.assertLess(v["roc_extra_pct"], v["roc_after_pct"])

    def test_rules_chain_from_rounded_numbers(self):
        r = self.f["rules"]
        for row in r["rows"]:
            self.assertEqual(row["loss_ratio_pct"], rnd(row["claims"] / r["premium"] * 100, 1))
            self.assertEqual(row["combined_pct"], rnd(row["loss_ratio_pct"] + 30, 1))
        for a, b in zip(r["rows"], r["rows"][1:]):
            self.assertEqual(b["claims"], rnd(a["claims"] * 1.1, 1))
        self.assertEqual(r["rows"][0]["loss_ratio_pct"], 70.0)

    def test_partner_value_formula(self):
        p = self.f["partner"]
        self.assertEqual(p["margin_stream"], rnd(p["margin"] / (1 - p["retention_pct"] / 100), 0))
        self.assertEqual(p["value"], p["margin_stream"] - p["fee"])
        self.assertEqual(p["shortfall"], p["typical_total"] - p["value_total"])
        self.assertEqual(p["fees_paid"], p["sales"] * p["fee"])

    def test_renewal_cap_cost(self):
        r = self.f["renewal"]
        self.assertEqual(r["cap_cost"], r["pif"] * r["gap"])


if __name__ == "__main__":
    unittest.main()

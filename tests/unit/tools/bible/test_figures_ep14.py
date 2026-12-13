"""Episode 14 figures: layers, gross-to-net, capital and the hail event reconcile."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep14  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp14(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep14.extra()

    def test_claims_through_the_layer(self):
        c = self.f["claims"]
        for r in c["rows"]:
            self.assertEqual(r["claim"], r["recovery"] + r["net"])
        self.assertEqual((c["total_recovery"], c["total_net"]), (400000, 1600000))
        t = self.f["tower"]
        self.assertEqual(t["net"], 2500000 - t["total_recovery"])
        self.assertEqual(self.f["ppo"]["total"], 2500000)

    def test_quota_share_gross_to_net(self):
        q = self.f["quota_share"]
        self.assertEqual(q["net_premium"] + q["ceded_premium"], q["gross_premium"])
        self.assertEqual(q["net_claims"] + q["ceded_claims"], q["gross_claims"])
        self.assertEqual(q["net_costs"] + q["commission"], q["gross_costs"])
        self.assertEqual(q["net_result"], q["net_premium"] - q["net_claims"] - q["net_costs"])
        self.assertEqual(q["gross_result"], 491000)
        self.assertEqual(q["net_result"], rnd(q["gross_result"] * q["kept_pct"] / 100, 0))

    def test_xl_cost_and_capital(self):
        x = self.f["xl_cost"]
        self.assertEqual(x["net_result"], x["gross_result"] - (x["price"] - x["expected_recoveries"]))
        for case in (self.f["capital"]["before"], self.f["capital"]["after"]):
            self.assertEqual(case["capital"], sum(r["capital"] for r in case["rows"]))
            for r in case["rows"]:
                self.assertEqual(r["capital"] * 100, r["premium"] * r["per_100"])
            self.assertEqual(case["roc_pct"], rnd(case["result"] / case["capital"] * 100, 1))
        self.assertEqual(self.f["capital"]["before"]["roc_pct"], 23.4)

    def test_hail_and_retention(self):
        h = self.f["hail"]
        for case in (h["now"], h["grown"]):
            self.assertEqual(case["gross"], case["claims"] * h["avg_claim"])
            self.assertEqual(case["net"], case["gross"] - case["recovery"])
            self.assertEqual(case["share_pct"], rnd(case["region_pif"] / case["book_pif"] * 100, 1))
        self.assertLessEqual(h["now"]["net"], h["event_limit"])
        self.assertGreater(h["grown"]["net"], h["event_limit"])
        r = self.f["retention_offer"]
        self.assertEqual(r["average_gain"], r["saving"] - r["extra_expected_kept"])
        self.assertEqual(r["bad_year_change"], r["saving"] - r["big_extra_kept"])
        self.assertGreater(r["big_net"], h["claim_limit"])


if __name__ == "__main__":
    unittest.main()

"""Episode 8 figures: the matching arithmetic checks on the rounded numbers shown."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep08  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp08(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep08.extra()
        self.m = self.f["matching"]

    def test_margin_now_is_the_subtraction(self):
        m = self.m
        self.assertEqual(m["costs"], rnd(m["premium"] * 0.30, 0))
        self.assertEqual(m["margin"], m["premium"] - m["loss_cost"] - m["costs"])
        self.assertEqual((m["premium"], m["loss_cost"], m["margin"]), (1200, 800, 40))

    def test_each_option_reconciles(self):
        m = self.m
        for key, cut in (("match", 0.05), ("half", 0.025)):
            o = m[key]
            self.assertEqual(o["price"], rnd(m["premium"] * (1 - cut), 0))
            self.assertEqual(o["costs"], rnd(o["price"] * 0.30, 0))
            self.assertEqual(o["margin"], o["price"] - m["loss_cost"] - o["costs"])
            self.assertEqual(o["given_up"], m["margin"] - o["margin"])
            self.assertEqual(o["sales"], rnd(100 * o["factor"], 1))
            self.assertEqual(o["total_margin"], rnd(o["sales"] * o["margin"], 0))
            self.assertEqual(o["predicted_gain_pct"], rnd(o["sales"] - 100, 1))
            self.assertEqual(o["loss_ratio_pct"], rnd(m["loss_cost"] / o["price"] * 100, 1))
            self.assertEqual(o["combined_ratio_pct"], rnd(o["loss_ratio_pct"] + 30, 1))

    def test_matching_gives_up_more_than_the_margin(self):
        m = self.m
        self.assertEqual(m["match"]["given_up"], 42)
        self.assertEqual(m["match"]["given_up"], rnd(m["premium"] * 0.05 * 0.70, 0))
        self.assertLess(m["match"]["margin"], 0)
        self.assertIsNone(m["match"]["breakeven_sales"])
        self.assertEqual(m["match"]["factor"], 1.166)  # episode 4's elasticity factor

    def test_half_breakeven(self):
        h = self.m["half"]
        self.assertEqual(h["breakeven_sales"], rnd(self.m["hold"]["total_margin"] / h["margin"], 1))
        self.assertEqual(h["breakeven_gain_pct"], rnd(h["breakeven_sales"] - 100, 1))
        self.assertGreater(h["breakeven_gain_pct"], h["predicted_gain_pct"])
        self.assertEqual(self.m["hold"]["total_margin"], 100 * self.m["margin"])

    def test_ranking_reshuffles(self):
        r = self.f["ranking"]
        self.assertEqual((r["rank_before"], r["rank_after"], r["rank_half"], r["rank_match"]), (2, 3, 2, 1))
        a = next(row for row in r["rows"] if row["key"] == "a")
        self.assertEqual(r["cutter_after"], rnd(a["before"] * 0.95, 0))

    def test_steps_end_at_the_options(self):
        s = self.f["steps"]
        self.assertEqual(s[0]["total_margin"], self.m["hold"]["total_margin"])
        self.assertEqual(s[5]["total_margin"], self.m["half"]["total_margin"])
        self.assertEqual(s[10]["total_margin"], self.m["match"]["total_margin"])
        self.assertEqual([x["rank"] for x in (s[0], s[5], s[10])], [3, 2, 1])

    def test_position_and_shares(self):
        for row in self.f["position"]["rows"]:
            self.assertEqual(row["index"], rnd(row["ours"] / row["market"] * 100, 1))
            self.assertEqual(row["gap_pct"], rnd(row["index"] - 100, 1))
        s = self.f["shares"]
        self.assertEqual(s["market_share_pct"], rnd(s["our_premium"] / s["market_premium"] * 100, 1))
        self.assertEqual(s["quote_share_pct"], rnd(s["our_quotes"] / s["site_searches"] * 100, 1))


if __name__ == "__main__":
    unittest.main()

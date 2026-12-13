"""Episode 10 figures: channel ratios add up, the partner's break-even and the commission ask
reconcile with the arithmetic on the rounded figures shown."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep10  # noqa: E402
from tiny_book_model import pct, rnd  # noqa: E402


class TestEp10(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep10.extra()

    def test_channel_combined_ratios(self):
        ch = self.f["channels"]
        for r in ch["rows"].values():
            self.assertEqual(r["acquisition_pct"], pct(r["cost_per_sale"] / ch["avg_premium"]))
            self.assertEqual(r["combined_pct"], rnd(ch["loss_ratio_pct"] + 30 + r["acquisition_pct"], 1))
            self.assertEqual(r["acquisition_total"], r["sales"] * r["cost_per_sale"])
            self.assertEqual(r["first_year_left"], ch["margin"] - r["cost_per_sale"])
            self.assertEqual(r["lifetime_margin"], rnd(ch["margin"] * r["years"], 0))
            self.assertEqual(r["lifetime_net"], r["lifetime_margin"] - r["cost_per_sale"])
        self.assertEqual(ch["margin"], rnd(ch["avg_premium"] * ch["margin_pct"] / 100, 0))
        self.assertEqual(ch["spend"], 140000)
        self.assertEqual(ch["lifetime_net_total"], ch["lifetime_margin_total"] - ch["spend"])
        self.assertGreater(ch["rows"]["direct"]["combined_pct"], 100)
        self.assertLess(ch["rows"]["pcw"]["combined_pct"], 100)
        self.assertGreater(ch["rows"]["direct"]["lifetime_net"], ch["rows"]["pcw"]["lifetime_net"])

    def test_partner_break_even_and_ask(self):
        s = self.f["scheme"]
        now, ask = s["now"], s["ask"]
        self.assertEqual(now["premium"] - now["claims"] - now["commission"] - now["other"], now["result"])
        self.assertEqual(s["break_even_commission_pct"], 100 - s["loss_ratio_pct"] - s["other_pct"])
        self.assertEqual(s["headroom_pts"], s["break_even_commission_pct"] - s["commission_pct"])
        at_break_even = figures_ep10.result_for(now["premium"], s["loss_ratio_pct"], s["break_even_commission_pct"])
        self.assertEqual(at_break_even["result"], 0)
        self.assertEqual(ask["result"], ask["premium"] - ask["claims"] - ask["commission"] - ask["other"])
        self.assertEqual(s["result_change"], ask["result"] - now["result"])
        self.assertEqual(s["result_change"], s["new_business_profit"] - s["extra_commission_old"])
        self.assertLess(ask["result"], now["result"])
        self.assertGreaterEqual(s["keep"]["result"], now["result"])
        self.assertEqual(s["need_premium"] * (ask["margin_pct"] / 100), now["result"])
        for row in s["slider"]:
            self.assertEqual(row["result"], rnd(now["premium"] * (100 - 62 - 18 - row["commission_pct"]) / 100, 0))

    def test_profit_share_bases(self):
        p = self.f["profit_share"]
        self.assertEqual(p["paid"] + p["unpaid"], p["incurred"])
        self.assertEqual(p["profit_paid_basis"], self.f["scheme"]["now"]["premium"] - p["paid"] - 156000 - 187200)
        self.assertGreater(p["share_paid"], 4 * p["share_incurred"])
        self.assertEqual(p["left_paid"], p["profit_incurred"] - p["share_paid"])

    def test_scorecard_and_audit(self):
        c = self.f["scorecard"]
        for r in c["rows"]:
            self.assertEqual(r["premium"], r["policies"] * r["avg_premium"])
            self.assertEqual(r["result"], r["premium"] - r["claims"] - r["commission"] - r["other"])
            self.assertEqual(r["combined_pct"], r["loss_ratio_pct"] + r["commission_pct"] + 18)
        self.assertEqual(sum(r["result"] for r in c["rows"]), c["total_result"])
        self.assertEqual((c["by_volume"][0], c["by_result"][-1]), ("b", "b"))
        a = self.f["authority"]
        self.assertEqual(a["premium_short"], a["policies_outside"] * a["short_each"])
        self.assertEqual(a["outside_pct"], a["outside"] * 2)


if __name__ == "__main__":
    unittest.main()

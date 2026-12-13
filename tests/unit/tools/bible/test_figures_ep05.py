"""Episode 5 figures: the price walk multiplies, earned rate averages, the squeeze reconciles."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep05  # noqa: E402
from tiny_book_model import rnd  # noqa: E402
from tiny_book_scenarios import rate_adequacy  # noqa: E402


class TestEp05(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep05.extra()

    def test_like_for_like(self):
        lfl = self.f["like_for_like"]
        self.assertEqual(lfl["after"], rnd(lfl["before"] * lfl["factor"], 2))

    def test_walk_steps_multiply_from_the_shown_numbers(self):
        w = self.f["walk"]
        self.assertEqual(w["after_mix"], rnd(w["before"] * w["mix_factor"], 2))
        self.assertEqual(w["after"], rnd(w["after_risk"] * w["rate_factor"], 2))
        self.assertEqual((w["before"], w["after_mix"], w["after"]), (605.88, 638.89, 690.0))
        self.assertEqual(w["combined_factor"], rnd(w["mix_factor"] * w["rate_factor"], 5))
        self.assertEqual(w["check_factor"], w["combined_factor"])
        self.assertEqual(w["combined_pct"], rnd((w["combined_factor"] - 1) * 100, 2))
        self.assertEqual(w["added_wrongly_pct"], rnd(w["rate_pct"] + w["mix_pct"], 2))

    def test_earned_rate_averages_half(self):
        e = self.f["earned"]
        self.assertEqual(e["year1_monthly_average_pct"], e["year1_pct"])
        self.assertEqual(e["year1_pct"], rnd(e["written_pct"] * e["year1_share_pct"] / 100, 1))
        self.assertTrue(all(m["earned_pct"] == e["year2_pct"] for m in e["months"][12:]))

    def test_squeeze_reconciles(self):
        s = self.f["squeeze"]
        ra = rate_adequacy()
        for row in s["rows"]:
            self.assertAlmostEqual(row["margin"], row["premium"] - row["claims"] - row["costs"], places=6)
            self.assertAlmostEqual(row["outgo"], row["claims"] + row["costs"], places=6)
            self.assertEqual(row["loss_ratio_pct"], rnd(row["claims"] / row["premium"] * 100, 1))
        self.assertEqual([r["loss_ratio_pct"] for r in s["rows"]], [ra["lr0_pct"], ra["lr1_pct"], ra["lr2_pct"]])
        self.assertEqual(s["gap_pct"], rnd((s["gap_factor"] - 1) * 100, 2))
        self.assertEqual(s["two_year_factor"], rnd(1.10 * 1.10, 2))

    def test_slider_matches_the_squeeze(self):
        sl = self.f["slider"]
        at8 = next(r for r in sl["rows"] if r["rate_pct"] == 8)
        self.assertEqual(at8["lr2_pct"], rate_adequacy()["lr2_pct"])
        self.assertEqual(sl["hold_rate_pct"], 21)
        for r in sl["rows"]:
            self.assertEqual(r["lr2_pct"], rnd(sl["claims"] / r["premium"] * 100, 1))

    def test_renewals_average_the_rate(self):
        r = self.f["renewals"]
        self.assertEqual(r["total"], 8500)
        self.assertEqual(r["average_pct"], 8.0)

    def test_check_shares_and_achieved_rate(self):
        c = self.f["check"]
        self.assertAlmostEqual(sum(r["share_pct"] for r in c["rows"]), 100.0, places=6)
        for r in c["rows"]:
            self.assertEqual(r["achieved_if_missed_pct"], rnd(c["intended_pct"] * (100 - r["share_pct"]) / 100, 2))
        self.assertEqual(c["achieved_pct"], 6.14)


if __name__ == "__main__":
    unittest.main()

"""Episode 7 figures: the covers reconcile to the book, and every derived figure is the
arithmetic on the rounded numbers shown beside it."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep07  # noqa: E402
from tiny_book_model import book_figures, rnd  # noqa: E402


class TestEp07(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep07.extra()
        self.book = book_figures()

    def test_covers_sum_to_the_book(self):
        rows = self.f["covers"]
        self.assertEqual(sum(r["claims"] for r in rows), self.book["claims"])
        self.assertEqual(sum(r["count"] for r in rows), self.book["claim_count"])
        self.assertEqual(sum(r["share_pct"] for r in rows), 100)
        self.assertEqual(round(sum(r["frequency_per_100"] for r in rows), 2), round(self.book["frequency"] * 100, 2))
        self.assertEqual(self.f["severity"], 3600)

    def test_severity_is_claims_over_count_exactly(self):
        for r in self.f["covers"]:
            self.assertEqual(r["severity"] * r["count"], r["claims"])

    def test_trends_and_contributions(self):
        for r in self.f["covers"]:
            self.assertEqual(r["loss_cost_trend_pct"], rnd(((1 + r["freq_trend_pct"] / 100) * (1 + r["sev_trend_pct"] / 100) - 1) * 100, 1))
            self.assertEqual(r["contribution_pts"], rnd(r["share_pct"] * r["loss_cost_trend_pct"] / 100, 1))
            self.assertEqual(r["series"][0], 100.0)
            self.assertEqual(r["series"][-1], rnd(100 + r["loss_cost_trend_pct"], 1))
        b = self.f["book"]
        self.assertEqual(b["trend_pct"], rnd(sum(r["contribution_pts"] for r in self.f["covers"]), 1))
        self.assertEqual(b["trend_pct"], 5.6)
        self.assertEqual(b["loss_ratio_flat_pct"], rnd(60.5 * (1 + b["trend_pct"] / 100), 1))
        self.assertEqual(b["loss_ratio_flat_pct"], b["exact_loss_ratio_flat_pct"])
        self.assertEqual(b["loss_ratio_with_rate_pct"], rnd(b["loss_ratio_flat_pct"] / (1 + b["rate_to_hold_pct"] / 100), 1))
        self.assertEqual(b["loss_ratio_with_rate_pct"], 60.5)

    def test_ten_percent_on_one_cover(self):
        rows = {r["key"]: r for r in self.f["ten_percent"]}
        bi = rows["tp_injury"]
        self.assertEqual((bi["claims_change_pct"], bi["loss_ratio_pct"]), (2.5, 62.0))
        self.assertEqual(bi["extra_claims"], 77850)
        exact = rnd((self.book["claims"] + bi["extra_claims"]) / self.book["gwp"] * 100, 1)
        self.assertEqual(exact, bi["loss_ratio_pct"])
        for r in rows.values():
            self.assertEqual(r["claims_change_pct"], r["share_pct"] / 10)
            self.assertEqual(r["loss_ratio_pct"], rnd((self.book["claims"] + r["extra_claims"]) / self.book["gwp"] * 100, 1))

    def test_slider_matches_exact_and_passes_through_ten(self):
        s = self.f["slider"]
        self.assertEqual(s["rows"][0]["loss_ratio_pct"], 60.5)
        self.assertEqual(s["rows"][10]["loss_ratio_pct"], 62.0)
        for r in s["rows"]:
            self.assertEqual(r["extra_claims"], 778500 * r["trend_pct"] // 100)
            exact = (self.book["claims"] * (1 + s["share_pct"] / 100 * r["trend_pct"] / 100)) / self.book["gwp"] * 100
            self.assertLessEqual(abs(exact - r["loss_ratio_pct"]), 0.1)

    def test_large_claim_against_trend(self):
        c = self.f["large_claim"]
        self.assertEqual(c["claim"], 2500000)
        self.assertEqual(c["loss_ratio_after_pct"], rnd(60.5 + c["points"], 1))
        self.assertEqual(c["loss_ratio_after_pct"], rnd((self.book["claims"] + c["claim"]) / self.book["gwp"] * 100, 1))
        self.assertEqual(c["trend_points"], 1.5)
        self.assertEqual(c["times"], rnd(c["points"] / c["trend_points"], 0))

    def test_quarter_diagnosis_adds_up(self):
        q = self.f["quarter"]
        self.assertEqual(q["others_total"] + q["large"], q["this_total"])
        self.assertEqual(q["this_total"], q["this_severity"] * q["claims"])
        self.assertEqual(q["others_total"], q["others_severity"] * q["others"])
        self.assertEqual(q["last_total"], q["last_severity"] * q["claims"])
        self.assertEqual(q["others_change_pct"], rnd((q["others_severity"] / q["last_severity"] - 1) * 100, 1))
        self.assertAlmostEqual(sum(q["segment_share_pct"].values()), 100.0, places=6)

    def test_weather_and_lever(self):
        w = self.f["weather"]
        self.assertEqual(sum(w["days"]), w["total"])
        self.assertEqual(len(w["days"]), 30)
        self.assertGreater(w["peak"], 10 * w["normal_max"])
        lv = self.f["lever"]
        self.assertEqual(lv["claims_change_pct"], -0.8)
        self.assertEqual(lv["loss_ratio_pct"], rnd(60.5 * (1 - 0.8 / 100), 1))
        self.assertEqual(lv["loss_ratio_pct"], 60.0)


if __name__ == "__main__":
    unittest.main()

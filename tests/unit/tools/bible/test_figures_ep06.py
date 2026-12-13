"""Episode 6 figures: segments stand still, the weighted average moves, and every split adds up."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep06  # noqa: E402
from tiny_book_model import SEGMENTS, book_figures, rnd  # noqa: E402
from tiny_book_more import channels  # noqa: E402


class TestEp06(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep06.extra()

    def test_no_segment_moves_and_the_book_does(self):
        b = self.f["blend"]
        for r in b["rows"]:
            self.assertEqual(r["loss_ratio_pct"], r["loss_ratio_after_pct"])
        self.assertEqual((b["before"]["loss_ratio_pct"], b["after"]["loss_ratio_pct"]), (60.5, 61.1))
        self.assertEqual(b["rise_pts"], 0.6)

    def test_shares_sum_and_weighted_average_matches_book(self):
        b = self.f["blend"]
        for col in ("share_before_pct", "share_after_pct"):
            self.assertAlmostEqual(sum(r[col] for r in b["rows"]), 100.0, places=6)
        self.assertEqual(b["weighted_before_pct"], b["before"]["loss_ratio_pct"])
        self.assertEqual(b["weighted_after_pct"], b["after"]["loss_ratio_pct"])
        self.assertEqual(sum(r["premium_after"] for r in b["rows"]), b["after"]["gwp"])
        self.assertEqual(sum(r["claims_after"] for r in b["rows"]), b["after"]["claims"])

    def test_slider_passes_through_both_books(self):
        rows = {r["young_pif"]: r for r in self.f["slider"]["rows"]}
        self.assertEqual(rows[1000]["loss_ratio_pct"], 60.5)
        self.assertEqual(rows[1500]["loss_ratio_pct"], 61.1)
        self.assertTrue(all(r["loss_ratio_pct"] < self.f["slider"]["young_loss_ratio_pct"] for r in rows.values()))

    def test_premium_pvm_sums_exactly(self):
        p = self.f["pvm"]["premium"]
        self.assertEqual(p["volume"] + p["mix"] + p["price"], p["total"])
        self.assertEqual(p["after"] - p["before"], p["total"])
        self.assertEqual(p["volume"], rnd(p["before"] * p["pif_change"] / p["pif_before"], 0))
        self.assertEqual(p["mix"], p["after_mix"] - p["before"] - p["volume"])
        self.assertEqual(p["price"], rnd(p["after_mix"] * p["rate_pct"] / 100, 0))

    def test_result_pvm_sums_exactly(self):
        r = self.f["pvm"]["result"]
        self.assertEqual(r["volume"] + r["mix"], r["total"])
        self.assertEqual(r["after"], r["premium_after"] - r["costs_after"] - r["claims_after"])
        self.assertEqual(r["volume"], rnd(r["before"] * 500 / 8500, 0))
        self.assertEqual(rnd(r["young_left_per_policy"] * 500, 0), r["total"])
        g = self.f["pvm"]["growth"]
        self.assertEqual((g["pif_pct"], g["premium_pct"], g["result_pct"]), (5.9, 11.7, 4.1))

    def test_map_reconciles_to_segments_channels_and_book(self):
        m = self.f["map"]
        book = book_figures()
        for key, seg in SEGMENTS.items():
            cells = [c for c in m["cells"] if c["segment"] == key]
            self.assertEqual(sum(c["pif"] for c in cells), seg["pif"])
            self.assertEqual(sum(c["claims"] for c in cells), rnd(seg["pif"] * seg["freq"] * seg["sev"], 0))
        ch = channels()
        for c in m["order"]:
            self.assertEqual(m["channels"][c]["pif"], ch[c]["invited"])
        self.assertEqual(sum(m["channels"][c]["premium"] for c in m["order"]), book["gwp"])
        self.assertEqual(sum(m["channels"][c]["claims"] for c in m["order"]), book["claims"])
        for cell in m["cells"]:
            self.assertEqual(cell["loss_ratio_pct"], rnd(cell["claims"] / cell["premium"] * 100, 1))
        self.assertEqual(m["grow"], ["mature", "direct"])


if __name__ == "__main__":
    unittest.main()

"""Episode 15 figures: the tenure table is the Tiny Book; differentials follow from the shown prices."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep15  # noqa: E402
from tiny_book_model import book_figures, rnd  # noqa: E402


class TestEp15(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep15.extra()

    def test_tenure_table_is_the_tiny_book(self):
        t = self.f["tenure"]
        book = book_figures()
        self.assertEqual((t["pif"], t["gwp"]), (book["pif"], book["gwp"]))
        for r in t["rows"]:
            self.assertEqual(r["gwp"], r["pif"] * r["premium"])
            self.assertEqual(r["gap"], r["premium"] - r["enbp"])
            self.assertEqual(r["diff_pct"], rnd((r["premium"] / r["enbp"] - 1) * 100, 1))

    def test_renewal_check_and_loading(self):
        r = self.f["renewal"]
        self.assertEqual(r["cap"], r["enbp"])
        self.assertEqual(r["over"], r["quote"] - r["enbp"])
        lo = self.f["loading"]
        self.assertEqual(lo["loaded"], rnd(lo["quote"] * 1.04, 2))
        self.assertEqual(lo["diff_after_pct"], rnd((lo["loaded"] / lo["enbp"] - 1) * 100, 1))
        self.assertEqual(lo["gap_after"], rnd(lo["loaded"] - lo["enbp"], 2))

    def test_complaints_and_paper(self):
        c = self.f["complaints"]
        for m, total in enumerate(c["totals"]):
            self.assertEqual(total, sum(row["counts"][m] for row in c["rows"]))
        self.assertEqual(c["price_multiple"], rnd(c["price_last"] / c["price_first"], 1))
        p = self.f["paper"]
        self.assertEqual(p["premium_impact"], p["premium"] * p["rate_pct"] // 100)
        fv = self.f["fair_value"]
        self.assertEqual(fv["addon_claims_per_100"], rnd(fv["addon_claims"] / fv["addon_premium"] * 100, 1))


if __name__ == "__main__":
    unittest.main()

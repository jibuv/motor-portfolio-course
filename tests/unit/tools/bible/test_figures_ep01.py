"""Episode 1 figures: each segment's result is its subtraction, and they sum to the book's."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep01  # noqa: E402


class TestEp01(unittest.TestCase):
    def test_segment_results_sum_to_the_book(self):
        f = figures_ep01.extra()
        for r in f["segments"]:
            self.assertEqual(r["left"], r["premium"] - r["costs"] - r["claims"])
        self.assertEqual(sum(r["left"] for r in f["segments"]), f["book_left"])
        self.assertEqual(f["book_left"], 491000)
        self.assertEqual((f["closest_to_loss"], f["earns_most"]), ("young", "mature"))


if __name__ == "__main__":
    unittest.main()

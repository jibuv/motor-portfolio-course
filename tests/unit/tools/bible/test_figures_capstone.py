"""Capstone figures follow from the numbers shown beside them."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
from figures_capstone import capstone  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestCapstone(unittest.TestCase):
    def test_chains(self):
        c = capstone()
        a, o, q = c["august"], c["october"], c["q3"]
        self.assertEqual(a["match_lr"], rnd(a["young_lr"] / 0.95, 1))
        self.assertGreater(a["match_cr"], 100)
        self.assertEqual(o["sds"], rnd((o["count"] - o["expected"]) / o["sd"], 2))
        self.assertTrue(2 < o["sds"] < 3)
        self.assertEqual(q["calendar_lr"], rnd(q["accident_lr"] - q["release_pts"], 1))


if __name__ == "__main__":
    unittest.main()

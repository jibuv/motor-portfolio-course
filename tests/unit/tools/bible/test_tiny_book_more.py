"""Shared extensions reconcile with the book and the funnel."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
from tiny_book_more import more  # noqa: E402
from tiny_book_scenarios import funnel  # noqa: E402


class TestMore(unittest.TestCase):
    def test_channels_add_up_to_the_funnel(self):
        ch, f = more()["channels"], funnel()
        for key in ("quotes", "sales", "invited", "renewed"):
            self.assertEqual(sum(ch[k][key] for k in ch["order"]), f[key], key)

    def test_covers_add_up_to_the_claims(self):
        c = more()["covers"]
        self.assertEqual(sum(r["claims"] for r in c["rows"]), c["total"])
        self.assertEqual(sum(r["share_pct"] for r in c["rows"]), 100)


if __name__ == "__main__":
    unittest.main()

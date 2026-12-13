"""Lab figures reconcile: the bridge sums exactly, the action and plan results are subtractions."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
from figures_lab import lab  # noqa: E402


class TestLab(unittest.TestCase):
    def test_bridge_sums_to_the_change(self):
        b = lab()["bridge"]
        self.assertEqual(b["volume"] + b["mix"] + b["rate"], b["change"])
        self.assertEqual((b["gwp0"], b["gwp1"]), (5150000, 6210000))

    def test_action_and_plan_results(self):
        a, p = lab()["action"], lab()["plan"]
        for r in (a["before"], a["after"]):
            self.assertEqual(r["left"], r["gwp"] - r["costs"] - r["claims"])
        self.assertEqual(p["result"], p["gwp"] - p["costs"] - p["claims"])

    def test_mi_statuses(self):
        m = lab()["mi"]
        self.assertEqual([r["status"] for r in m["months"]].count("red"), 1)


if __name__ == "__main__":
    unittest.main()

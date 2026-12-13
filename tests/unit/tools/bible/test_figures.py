"""The generator gathers the whole bible and it serialises cleanly."""
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import make_figures  # noqa: E402


class TestFigures(unittest.TestCase):
    def test_bible_has_the_tiny_book_and_its_scenarios(self):
        figures = make_figures.gather()
        self.assertEqual(set(figures), {"as_of", "tiny_book", "scenarios", "tiny_more", "lab", "capstone"})
        json.dumps(figures)  # must not raise


if __name__ == "__main__":
    unittest.main()

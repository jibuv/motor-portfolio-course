"""Tests for tools/checks/term_order.py."""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "checks"))
from term_order import check, patterns  # noqa: E402


def run(name, text):
    folder = tempfile.mkdtemp()
    path = os.path.join(folder, name)
    with open(path, "w") as handle:
        handle.write(text)
    return check(path, patterns())


class TermOrderTest(unittest.TestCase):
    """Uses the course spine (tools/checks/spine.py): "segment" is introduced in episode 1,
    "combined ratio" in episode 2 and "elasticity" in episode 4."""

    def test_flags_a_later_term(self):
        self.assertEqual(len(run("01-first.md", "The combined ratio is 90.5%.\n")), 1)

    def test_allows_terms_from_the_same_or_earlier_episodes(self):
        self.assertEqual(run("02-x.md", "Each segment has a combined ratio.\n"), [])

    def test_skips_the_hands_on_section(self):
        text = "# Scenes\nfine\n## Hands on to later episodes\nElasticity comes in episode 4.\n"
        self.assertEqual(run("01-x.md", text), [])


class TermOrderEpisodeFourTest(unittest.TestCase):
    def test_a_term_two_episodes_early_is_flagged(self):
        self.assertEqual(len(run("02-y.md", "Price elasticity matters.\n")), 1)


if __name__ == "__main__":
    unittest.main()

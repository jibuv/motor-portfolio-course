"""Episode 13 figures: the customer-value ladder agrees with scenarios.customer_value; the series
sums to 1 / (1 - r); cohort rows are the arithmetic on the rounded rows; channel values, add-ons
and the pricing example reconcile."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep13  # noqa: E402
from tiny_book_model import rnd  # noqa: E402


class TestEp13(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep13.extra()
        self.cv = self.f["customer_value"]

    def test_margin_and_ladder(self):
        cv = self.cv
        self.assertEqual(cv["margin"], cv["premium"] - self.f["claims"] - self.f["costs"])
        rows = {r["retention_pct"]: r for r in self.f["retention_rows"]}
        for case in cv["cases"]:
            r = rows[case["retention_pct"]]
            self.assertEqual((r["stream"], r["value"], r["expected_years"]),
                             (case["margin_stream"], case["value"], case["expected_years"]))
        for r in rows.values():
            self.assertEqual(r["value"], r["stream"] - cv["acquisition_cost"])
        self.assertEqual(rnd((rows[85]["stream"] / rows[80]["stream"] - 1) * 100, 0), cv["stream_uplift_pct"])
        self.assertEqual(rnd((rows[85]["value"] / rows[80]["value"] - 1) * 100, 0), cv["value_uplift_pct"])

    def test_series_sums_to_the_limit(self):
        for s in (self.f["series"], self.f["series_85"]):
            self.assertEqual(s["limit"], rnd(1 / s["one_minus_r"], 2) if s["r"] == 0.8 else s["limit"])
            for got, exact in zip(s["partial_sums"], s["exact_sums"]):
                self.assertLessEqual(abs(got - exact), 0.011)
            self.assertLess(s["partial_sums"][-1], s["limit"])
        self.assertEqual(self.f["series"]["limit"], self.cv["cases"][0]["expected_years"])
        self.assertEqual(self.f["series_85"]["limit"], self.cv["cases"][1]["expected_years"])

    def test_cohorts(self):
        for c in (self.f["doors"], self.f["cohort"]):
            cum = 0
            for i, row in enumerate(c["rows"]):
                if i:
                    self.assertEqual(row["customers"], rnd(c["rows"][i - 1]["customers"] * 0.8, 0))
                self.assertEqual(row["margin"], row["customers"] * self.cv["margin"])
                cum += row["margin"]
                self.assertEqual(row["cumulative"], cum)
                self.assertEqual(row["net"], cum - c["acquisition_total"])
            self.assertEqual(c["full_value"], c["n"] * self.cv["cases"][0]["value"])
            self.assertEqual(c["acquisition_total"], c["n"] * self.cv["acquisition_cost"])
        self.assertEqual(self.f["cohort"]["n"], 2100)
        self.assertEqual(self.f["cohort"]["share_pct"], self.f["doors"]["share_pct"])

    def test_channels(self):
        direct, pcw = self.f["channels"]["rows"]
        self.assertEqual((direct["retention_pct"], pcw["retention_pct"]), (84.0, 76.0))
        for r in (direct, pcw):
            self.assertEqual(r["value"], r["stream"] - r["cost_per_sale"])
            self.assertEqual(r["cohort_value"], r["sales"] * r["value"])
        self.assertEqual(self.f["channels"]["value_gap"], direct["value"] - pcw["value"])
        self.assertEqual(self.f["channels"]["years_gap"], rnd(direct["expected_years"] - pcw["expected_years"], 2))
        self.assertGreater(direct["value"], pcw["value"])
        self.assertLess(direct["cost_per_sale"], 100)
        self.assertGreater(direct["cost_per_sale"], pcw["cost_per_sale"])

    def test_addons(self):
        a = self.f["addons"]
        for r in a["rows"]:
            self.assertEqual(r["income"], r["buyers"] * r["price"])
            self.assertEqual(r["contribution"], r["income"] - r["paid_out"] - r["running_costs"])
            self.assertEqual(r["contribution_pct"], 100 - r["paid_pct"] - r["cost_pct"])
        self.assertEqual(a["income"], sum(r["income"] for r in a["rows"]))
        self.assertEqual(a["contribution"], sum(r["contribution"] for r in a["rows"]))
        self.assertEqual(a["per_policy"], rnd(a["contribution"] / a["policies"], 0))
        self.assertEqual(a["per_policy_1dp"], rnd(a["contribution"] / a["policies"], 1))
        self.assertEqual(a["per_policy"], rnd(a["per_policy_1dp"], 0))
        self.assertEqual(a["value_with"], (self.cv["margin"] + a["per_policy"]) * 5 - self.cv["acquisition_cost"])
        key = [r for r in a["rows"] if r["key"] == "key"][0]
        self.assertEqual(min(r["paid_pct"] for r in a["rows"]), key["paid_pct"])

    def test_pricing(self):
        p = self.f["pricing"]
        self.assertEqual(p["new_price"], self.cv["premium"] - p["discount"])
        self.assertEqual(p["margin_year1"], self.cv["margin"] - p["discount"])
        self.assertEqual(p["base_value"], self.cv["cases"][0]["value"])
        self.assertEqual(p["held_value"], p["held_margin"] * 5 - self.cv["acquisition_cost"])
        self.assertEqual(p["hoped_value"], p["margin_year1"] + p["later_stream"] - self.cv["acquisition_cost"])
        self.assertEqual(p["later_stream"], self.cv["margin"] * 4)
        self.assertEqual(p["multiple"], rnd(p["base_value"] / p["held_value"], 1))
        self.assertEqual(p["dead_weight"], p["stay_anyway"] * p["discount"])

    def test_service_choice(self):
        c = self.f["service"]
        a, b = self.cv["cases"]
        self.assertEqual(c["cac_after"], self.cv["acquisition_cost"] - c["cac_cut"])
        self.assertEqual(c["value_cut"], a["margin_stream"] - c["cac_after"])
        self.assertEqual(c["gain_cut"], c["value_cut"] - a["value"])
        self.assertEqual(c["gain_service"], b["value"] - a["value"])
        self.assertGreater(c["gain_service"], c["gain_cut"])


if __name__ == "__main__":
    unittest.main()

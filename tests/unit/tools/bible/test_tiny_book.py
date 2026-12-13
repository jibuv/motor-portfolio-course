"""Reconcile tests for the Tiny Book: totals equal the parts as shown, and every derived
figure equals the arithmetic on the rounded numbers shown beside it (bible rule 2)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
from tiny_book_model import rnd, tiny_book  # noqa: E402
from tiny_book_scenarios import scenarios  # noqa: E402

BOOK = tiny_book()
SC = scenarios()


class TestBook(unittest.TestCase):
    def test_segments_sum_to_the_book(self):
        segs, book = BOOK["segments"].values(), BOOK["book"]
        for key in ("pif", "gwp", "claims", "claim_count"):
            self.assertEqual(sum(s[key] for s in segs), book[key], key)

    def test_owner_headline_figures(self):
        b = BOOK["book"]
        self.assertEqual((b["gwp"], b["claims"], b["avg_premium"]), (5150000, 3114000, 605.88))
        self.assertEqual((b["loss_ratio_pct"], b["combined_ratio_pct"], b["frequency"]), (60.5, 90.5, 0.1018))

    def test_segment_rows_follow_from_their_shown_inputs(self):
        for s in BOOK["segments"].values():
            self.assertEqual(s["loss_cost"], rnd(s["frequency"] * s["severity"], 0))
            self.assertEqual(s["loss_ratio_pct"], rnd(100 * s["loss_cost"] / s["premium"], 1))
            self.assertEqual(s["combined_ratio_pct"], rnd(s["loss_ratio_pct"] + 30, 1))

    def test_underwriting_result_is_premium_less_expenses_less_claims(self):
        b = BOOK["book"]
        self.assertEqual(b["underwriting_result"], b["gwp"] - rnd(b["gwp"] * 0.30, 0) - b["claims"])


class TestScenarios(unittest.TestCase):
    def test_mix_shift(self):
        m = SC["mix_shift"]
        self.assertEqual((m["after"]["gwp"], m["after"]["loss_ratio_pct"], m["after"]["avg_premium"]),
                         (5750000, 61.1, 638.89))
        self.assertEqual(m["avg_premium_change_pct"], rnd((m["avg_premium_factor"] - 1) * 100, 2))

    def test_price_walk_multiplies_as_shown(self):
        p = SC["price_walk"]
        self.assertEqual(p["combined_factor"], rnd(p["rate_factor"] * p["mix_factor"], 5))
        self.assertEqual(p["combined_pct"], 13.88)
        self.assertEqual(p["avg_after"], rnd(SC["mix_shift"]["after"]["avg_premium"] * p["rate_factor"], 2))
        self.assertEqual(p["combined_pct"], rnd((p["avg_after"] / p["avg_before"] - 1) * 100, 2))

    def test_rate_adequacy_chains_from_the_shown_loss_ratio(self):
        r = SC["rate_adequacy"]
        self.assertEqual(r["lr1_pct"], rnd(r["lr0_pct"] * r["inflation_factor"] / r["earned_factor_y1"], 1))
        self.assertEqual((r["lr1_pct"], r["lr2_pct"], r["gap_pct"]), (64.0, 67.8, 1.85))

    def test_funnel(self):
        f = SC["funnel"]
        self.assertEqual(f["pif_next"], f["renewed"] + f["sales"])
        self.assertEqual((f["conversion_pct"], f["retention_pct"], f["pif_change_pct"]), (3.0, 80.0, 4.7))
        self.assertEqual(f["standstill_sales"], f["invited"] - f["renewed"])

    def test_elasticity_from_shown_factors(self):
        e = SC["elasticity"]
        for move in e["moves"]:
            self.assertEqual(move["conversion_pct"], rnd(e["base_conversion_pct"] * move["factor"], 2))
        self.assertEqual([m["conversion_pct"] for m in e["moves"]], [3.5, 2.59])

    def test_customer_value(self):
        c = SC["customer_value"]
        self.assertEqual([x["value"] for x in c["cases"]], [370, 520])
        for x in c["cases"]:
            self.assertEqual(x["value"], x["margin_stream"] - c["acquisition_cost"])

    def test_plan_variance_parts_sum_to_the_shortfall(self):
        p = SC["plan_vs_actual"]
        self.assertEqual((p["plan_result"], p["actual_result"]), (34400, 18450))
        self.assertEqual(p["volume_effect"] + p["loss_ratio_effect"], p["shortfall"])

    def test_noise_chain(self):
        n = SC["noise"]
        self.assertEqual(n["expected"], rnd(n["policies_per_month"] * 0.20, 2))
        self.assertEqual(n["sd"], rnd(n["expected"] ** 0.5, 2))
        self.assertEqual(n["upper_2sd"], rnd(n["expected"] + 2 * n["sd"], 2))

    def test_reinsurance_layers_add_up(self):
        r = SC["reinsurance"]
        self.assertEqual(r["retention"] + r["recovery"] + r["above_layer"], r["claim"])
        self.assertEqual(r["net"], r["retention"] + r["above_layer"])


if __name__ == "__main__":
    unittest.main()

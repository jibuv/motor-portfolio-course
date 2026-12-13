/**
 * sheet.js — Episode 7 cheat sheet: six lines and six terms, plus the episode's glossary list
 * (every term the episode introduces, for The Index).
 */

import { bibleFigures } from "../bible/figures.js";
import { formatFixed, formatThousands } from "../../domain/format.js";

const ep07SheetF = bibleFigures.ep07;
const ep07SheetBook = bibleFigures.tiny_book.book;
const ep07SheetAd = ep07SheetF.covers[0];
const ep07SheetBi = ep07SheetF.slider.rows[10];
const ep07SheetQ = ep07SheetF.quarter;
const ep07SheetL = ep07SheetF.large_claim;
const ep07SheetS = (v, p) => `${v < 0 ? "−" : "+"}${formatFixed(Math.abs(v), p)}%`;

/** The cheat-sheet lines. */
export const ep07CheatLines = [
  { parts: [{ text: "Average claim", tone: "ember" }, { text: " = claims paid ÷ number of claims" }], note: `The book: ${formatThousands(ep07SheetBook.claims)} ÷ ${formatThousands(ep07SheetBook.claim_count)} = ${formatThousands(ep07SheetF.severity)}. Work cover by cover.` },
  { parts: [{ text: "Loss cost trend", tone: "amber" }, { text: " = (1 + frequency) × (1 + severity) − 1" }], note: `Accidental damage: ${formatFixed(1 + ep07SheetAd.freq_trend_pct / 100, 2)} × ${formatFixed(1 + ep07SheetAd.sev_trend_pct / 100, 2)} → ${ep07SheetS(ep07SheetAd.loss_cost_trend_pct, 1)}.` },
  { parts: [{ text: "A cover moves the book", tone: "teal" }, { text: " by its share of claims × its trend" }], note: `Bodily injury: ${ep07SheetF.slider.share_pct}% × 10% = ${formatFixed(ep07SheetBi.claims_change_pct, 1)}% more claims: ${formatFixed(ep07SheetBook.loss_ratio_pct, 1)}% → ${formatFixed(ep07SheetBi.loss_ratio_pct, 1)}%.` },
  { parts: [{ text: "One large claim is not a trend", tone: "plum" }], note: `${formatThousands(ep07SheetL.claim)} adds ${formatFixed(ep07SheetL.points, 1)} points once; a 10% trend adds ${formatFixed(ep07SheetL.trend_points, 1)}.` },
  { parts: [{ text: "Severity jumped?", tone: "lime" }, { text: " Remove large claims, compare like with like" }], note: `Without one large claim: ${formatThousands(ep07SheetQ.others_severity)}, ${ep07SheetS(ep07SheetQ.others_change_pct, 1)}. Inflation, mix, or large claims.` },
  { parts: [{ text: "Tell pricing and reserving", tone: "amber" }], note: `Claims trend ${ep07SheetS(ep07SheetF.book.trend_pct, 1)}: loss ratio ${formatFixed(ep07SheetF.book.loss_ratio_flat_pct, 1)}% with no rate; about ${formatFixed(ep07SheetF.book.rate_to_hold_pct, 1)}% rate holds it.` },
];

/** The six terms shown on the sheet. */
export const ep07SheetTerms = [
  { term: "Third-party bodily injury", definition: "the cover that pays for injuries the policyholder causes to other people: few claims, large and slow." },
  { term: "Total loss", definition: "a car written off because repair would cost more than it is worth; the insurer pays its value." },
  { term: "Cycle time", definition: "the days a claim takes from report to closing; longer means more hire-car days and cost." },
  { term: "Repair network", definition: "garages the insurer directs claims to at agreed prices and quality." },
  { term: "Large-loss watch-list", definition: "claims above a set size, followed one by one and kept out of the trend." },
  { term: "Weather event", definition: "hail, flood or a storm that brings many claims in a few days: a spike, not a trend." },
];

/** Every term Episode 7 introduces, for the glossary. */
export const ep07Glossary = [
  ...ep07SheetTerms,
  { term: "Accidental damage", definition: "the cover that pays to repair or replace the policyholder's own car after a crash or other damage, whoever is at fault." },
  { term: "Third-party property damage", definition: "the cover that pays for other people's cars and property that the policyholder damaged." },
  { term: "Theft", definition: "the cover that pays when the car, or parts of it, is stolen; car values and security drive it." },
  { term: "Windscreen", definition: "the cover that pays to repair or replace glass: frequent and small, dearer when cameras behind it need recalibrating." },
  { term: "ADAS", definition: "advanced driver-assistance systems: cameras and sensors behind glass and bumpers that must be set up again after some repairs." },
  { term: "Recovery", definition: "money won back after a claim is paid, from an at-fault party's insurer or from selling a written-off car." },
  { term: "Claims inflation drivers", definition: "the separate causes of rising claim costs: repair labour and parts, paint, ADAS calibration, electric-vehicle repairs, used-car values, hire cars and injury awards." },
];

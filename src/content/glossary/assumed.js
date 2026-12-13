/**
 * assumed.js — terms the course uses freely because the pricing and reserving courses teach them
 * (SYLLABUS.md section 14). Listed in The Index without an episode, with a pointer to that course.
 */

/** Assumed terms, each `{ term, definition }`. */
export const glossaryAssumed = [
  { term: "Loss ratio", definition: "claims divided by premium (from the pricing course)." },
  { term: "Frequency", definition: "claims per policy-year (from the pricing course)." },
  { term: "Severity", definition: "the average cost of one claim (from the pricing course)." },
  { term: "Loss cost", definition: "expected claims cost per policy: frequency times severity (from the pricing course)." },
  { term: "Relativity", definition: "a rating factor's multiplier against the base level (from the pricing course)." },
  { term: "GLM", definition: "generalised linear model, the usual tool for building relativities (from the pricing course)." },
  { term: "Rating factor", definition: "a feature of the risk used to set the price, such as age or vehicle (from the pricing course)." },
  { term: "Base rate", definition: "the price before rating-factor relativities are applied (from the pricing course)." },
  { term: "Credibility", definition: "how much weight a thin cell's own experience deserves against a wider average (from the pricing course)." },
  { term: "Claims inflation", definition: "the year-on-year rise in the cost of claims, the loss-cost trend (from the pricing course)." },
  { term: "Excess", definition: "the part of each claim the customer pays, also called a deductible (from the pricing course)." },
  { term: "Ultimate loss ratio", definition: "the loss ratio once every claim for the period is finally settled (from the reserving course)." },
  { term: "IBNR", definition: "incurred but not reported: claims that have happened but are not yet known (from the reserving course)." },
  { term: "Case reserve", definition: "the claims handler's estimate of what a known claim will still cost (from the reserving course)." },
  { term: "Development", definition: "how a period's claims estimate moves as claims are reported and settled (from the reserving course)." },
  { term: "Actual versus expected", definition: "comparing what happened with what the model or plan expected (from the reserving course)." },
];

/**
 * stations.js — the journey map: one trading year with the Tiny Book. Each station is a place
 * on the trading floor; the four lines are the year's quarters (January to December), running
 * as a snake: eight stations along the top, eight back along the bottom. Labels alternate
 * above and below so neighbours never touch. Data only, in stage units (1600 x 900); artwork above y = 640.
 */

/** The lines, one per quarter, in drawing order. */
export const mapLines = [
  { id: "q1", name: "Q1", tone: "main", points: [[110, 290], [307, 290], [504, 290], [701, 290]] },
  { id: "q2", name: "Q2", tone: "engine", points: [[701, 290], [898, 290], [1095, 290], [1292, 290]] },
  { id: "q3", name: "Q3", tone: "outer", points: [[1292, 290], [1489, 290], [1545, 290], [1545, 535], [1489, 535], [1292, 535], [1095, 535]] },
  { id: "q4", name: "Q4", tone: "critics", points: [[1095, 535], [898, 535], [701, 535], [504, 535], [307, 535], [110, 535]] },
];

/** The legend under the map: [tone, what that line means]. */
export const mapLegend = [
  ["main", "Q1 · January to March: learning the book"],
  ["engine", "Q2 · April to June: price, mix and claims"],
  ["outer", "Q3 · July to September: market, rules, partners, levers"],
  ["critics", "Q4 · October to December: plan, value, vault, committee, horizon"],
];

/** Stations by episode number: x, y, the place's name, its quarter's line, label side. */
export const mapStations = {
  1: { x: 110, y: 290, name: "The Desk", line: "main", side: "above" },
  2: { x: 307, y: 290, name: "The Ledger", line: "main", side: "below" },
  3: { x: 504, y: 290, name: "The Control Room", line: "main", side: "above" },
  4: { x: 701, y: 290, name: "The Funnel", line: "main", side: "below" },
  5: { x: 898, y: 290, name: "The Price Board", line: "engine", side: "above" },
  6: { x: 1095, y: 290, name: "The Mixing Room", line: "engine", side: "below" },
  7: { x: 1292, y: 290, name: "The Claims Floor", line: "engine", side: "above" },
  8: { x: 1489, y: 290, name: "The Window", line: "outer", side: "above" },
  9: { x: 1489, y: 535, name: "The Gate", line: "outer", side: "below" },
  10: { x: 1292, y: 535, name: "The Partners' Room", line: "outer", side: "above" },
  11: { x: 1095, y: 535, name: "The Lever Room", line: "outer", side: "below" },
  12: { x: 898, y: 535, name: "The Planning Table", line: "critics", side: "above" },
  13: { x: 701, y: 535, name: "The Customer Lounge", line: "critics", side: "below" },
  14: { x: 504, y: 535, name: "The Vault", line: "critics", side: "above" },
  15: { x: 307, y: 535, name: "The Committee Room", line: "critics", side: "below" },
  16: { x: 110, y: 535, name: "The Horizon", line: "critics", side: "above" },
};

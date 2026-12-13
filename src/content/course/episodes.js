/**
 * episodes.js — the course's episodes, in order: number, id, title, the colour
 * of its world and a bright accent, and whether it can be opened yet. The
 * journey map places them (stations.js); the catalogue holds the playable ones.
 *
 * To add an episode: add a row here, a station in stations.js, its folder in
 * src/content/epNN/, register it in catalogue.js and list its id in courseBuiltIds.
 */

/**
 * @typedef {Object} Episode
 * @property {number} number Counted from 1.
 * @property {string} id e.g. `"ep02"`.
 * @property {string} title The episode's title.
 * @property {string} colour Its colour world's background.
 * @property {string} accent A bright detail colour in that world.
 * @property {string} text Text colour on its background.
 * @property {boolean} available False until the episode is built.
 * @property {number} height Kept for the old shelf (unused by the map).
 */

/** [number, id, title, background, accent]: the 16 episodes (design/worlds.json). */
const courseEpisodeRows = [
  [1, "ep01", "The portfolio manager's job", "#13294B", "#F6B042"],
  [2, "ep02", "The motor P&L and its KPIs", "#0F3B2E", "#F2B84B"],
  [3, "ep03", "Management information and dashboards", "#0B1E2D", "#FFB547"],
  [4, "ep04", "Volume: the funnel", "#3A1450", "#FFC24A"],
  [5, "ep05", "Rate monitoring", "#4A1426", "#FFBE3D"],
  [6, "ep06", "Mix and segmentation", "#0E4A52", "#F7B547"],
  [7, "ep07", "Claims trends from the portfolio view", "#33241A", "#F5B03E"],
  [8, "ep08", "Market and competitors", "#1C3557", "#FFC04D"],
  [9, "ep09", "Underwriting appetite, rules and fraud", "#2B3512", "#F5BC45"],
  [10, "ep10", "Distribution and partners", "#23205A", "#FFBF47"],
  [11, "ep11", "Taking action and testing it", "#262B33", "#FFB93F"],
  [12, "ep12", "Planning, forecasting and variance", "#123D3A", "#F6B746"],
  [13, "ep13", "Customer value and retention", "#4B1C3F", "#FFC34E"],
  [14, "ep14", "Reinsurance, capital and risk appetite", "#1E2A38", "#F7BA48"],
  [15, "ep15", "Conduct, regulation and governance", "#3D1A1A", "#F8BD4A"],
  [16, "ep16", "What is changing, and the classic failures", "#1D1442", "#FFC14C"],
];

/** Episodes that have been built and can be played. */
export const courseBuiltIds = ["ep01", "ep02", "ep03", "ep04", "ep05", "ep06", "ep07", "ep08", "ep09", "ep10", "ep11", "ep12", "ep13", "ep14", "ep15", "ep16"];

/** @type {Episode[]} */
export const courseEpisodes = courseEpisodeRows.map(([number, id, title, colour, accent]) => (
  { number, id, title, colour, accent, text: "#FBF1DC", available: courseBuiltIds.includes(id), height: 460 }
));

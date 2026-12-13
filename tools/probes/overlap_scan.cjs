// overlap_scan.cjs — like page_shots.cjs, but instead of screenshots it reports text that overlaps,
// runs off the stage or into the caption zone, page by page. Screenshots only of flagged pages.
// Usage: node tools/probes/overlap_scan.cjs <dist/index.html> <out dir> <scene id> [scene id ...]
// Writes <out>/issues.tsv (scene, page, issues) and <out>/<scene>-p<N>.png for flagged pages.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const probe = fs.readFileSync(path.join(__dirname, "overlap.js"), "utf8");
(async () => {
  const [html, out, ...ids] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const rows = [];
  await Promise.all(ids.map(async (id) => {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.setItem("courseProgress", JSON.stringify({ version: 1, episodes: {}, settings: { reducedMotion: null, stepMode: true } })));
    await page.goto(`file://${path.resolve(html)}#play=${id}`);
    let label = "";
    for (let n = 1; n <= 30; n += 1) {
      // Wait until the page has finished and waits for →, or 12 s for an interaction.
      for (let t = 0; t < 120; t += 1) {
        const state = await page.evaluate(() => ({ waiting: document.getElementById("app").dataset.waiting, label: document.querySelector(".chrome-page")?.textContent || "" }));
        if (state.waiting === "true" && state.label) break;
        await page.waitForTimeout(100);
      }
      const now = await page.evaluate(() => document.querySelector(".chrome-page")?.textContent || "");
      if (!now.startsWith(`Page ${now.split(" ")[1]?.split(".")[0]}`) || (label && now.split(".")[0] !== label.split(".")[0])) break;
      label = now;
      const data = JSON.parse(await page.evaluate(probe));
      if (data.issues.length || errors.length) {
        await page.screenshot({ path: path.join(out, `${id}-p${n}.png`) });
        rows.push([id, now, data.issues.join(" | ") + (errors.length ? ` ERR ${errors.join(";")}` : "")].join("\t"));
      }
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(300);
    }
    await page.close();
  }));
  await browser.close();
  fs.writeFileSync(path.join(out, "issues.tsv"), rows.sort().join("\n") + "\n");
  console.log(`${rows.length} flagged pages from ${ids.length} scenes → ${out}`);
})();

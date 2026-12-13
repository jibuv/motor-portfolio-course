(() => {
  // Probe: visible SVG text on the stage that overlaps other visible text, runs off the
  // 1600 x 900 stage, or reaches into the caption zone (below y = 700).
  const svg = document.querySelector("svg");
  if (!svg) return JSON.stringify({ issues: ["no svg"] });
  const ctm = svg.getScreenCTM().inverse();
  const boxes = [];
  for (const node of svg.querySelectorAll("text")) {
    if (node.closest(".stage-ambient") || node.closest("[class*=chrome]") || node.closest(".drag-token")) continue;
    if (!node.textContent.trim()) continue;
    if (node.checkVisibility && !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let faded = false;
    for (let el = node; el && el !== svg; el = el.parentElement) {
      if (parseFloat(getComputedStyle(el).opacity) < 0.05) { faded = true; break; }
    }
    if (faded) continue;
    const r = node.getBoundingClientRect();
    if (!r.width) continue;
    const a = new DOMPoint(r.left, r.top).matrixTransform(ctm);
    const b = new DOMPoint(r.right, r.bottom).matrixTransform(ctm);
    boxes.push({ t: node.textContent.trim().slice(0, 28), x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  }
  const issues = [];
  for (const k of boxes) {
    if (k.x1 < -2 || k.x2 > 1602 || k.y1 < -2) issues.push(`off stage: "${k.t}"`);
    if (k.y2 > 700) issues.push(`caption zone: "${k.t}" (y ${Math.round(k.y2)})`);
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const p = boxes[i];
      const q = boxes[j];
      const w = Math.min(p.x2, q.x2) - Math.max(p.x1, q.x1);
      const h = Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1);
      if (w > 4 && h > 6) {
        const small = Math.min((p.x2 - p.x1) * (p.y2 - p.y1), (q.x2 - q.x1) * (q.y2 - q.y1));
        if (w * h > 0.15 * small) issues.push(`overlap: "${p.t}" / "${q.t}"`);
      }
    }
  }
  return JSON.stringify({ issues: issues.slice(0, 6) });
})()

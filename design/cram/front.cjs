/**
 * front.cjs — the cram sheet's front and back matter: cover with the seven parts, welcome and
 * contents (with the journey strip and the box legend), and the formula sheet with the Tiny
 * Book at a glance and space for notes. Page numbers come from design/cram/pages.json when
 * build_pages has written it.
 */

const fs = require("fs");
const path = require("path");
const { Paragraph, TableRow, ImageRun, PageBreak, AlignmentType, BorderStyle } = require("docx");

const PARTS = [
  ["PART 1", "Learning the book", "Episodes 1–4", [1, 2, 3, 4]], ["PART 2", "Price, mix and claims", "Episodes 5–7", [5, 6, 7]],
  ["PART 3", "Market and the gate", "Episodes 8–9", [8, 9]], ["PART 4", "Partners and levers", "Episodes 10–11", [10, 11]],
  ["PART 5", "Plans and customers", "Episodes 12–13", [12, 13]], ["PART 6", "Limits and governance", "Episodes 14–15", [14, 15]],
  ["PART 7", "The horizon and traps", "Episode 16", [16]], ["EXTRAS", "Formula sheet", "Tiny Book, notes", []],
];
const pagesFile = path.join(__dirname, "pages.json");
const PAGES = fs.existsSync(pagesFile) ? JSON.parse(fs.readFileSync(pagesFile, "utf8")) : {};

function image(file, widthIn) {
  const buf = fs.readFileSync(file);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const px = Math.round(widthIn * 96);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 80 }, children: [new ImageRun({ type: "png", data: buf, transformation: { width: px, height: Math.round((px * h) / w) } })] });
}

function banner(P, title, sub) {
  return P.table([P.PAGE_W], [new TableRow({ children: [P.cell([P.para(title, { bold: true, size: 30, color: P.C.white, after: 40 }), P.para(`*${sub}*`, { size: 19, color: P.C.band, after: 0 })], { w: P.PAGE_W, fill: P.C.navy, margins: { top: 200, bottom: 180, left: 240, right: 200 } })] })]);
}

function partsGrid(P) {
  const w = P.PAGE_W / 4;
  const white = { style: BorderStyle.SINGLE, size: 18, color: "FFFFFF" };
  const tile = ([k, name, eps]) => P.cell([P.para(k, { bold: true, size: 15, color: "F2D58C", after: 20 }), P.para(name, { bold: true, size: 21, color: P.C.white, after: 20 }), P.para(eps, { size: 16, color: P.C.band, after: 0 })],
    { w, fill: P.C.blue, borders: { top: white, bottom: white, left: white, right: white }, margins: { top: 120, bottom: 120, left: 160, right: 120 } });
  return P.table([w, w, w, w], [new TableRow({ children: PARTS.slice(0, 4).map(tile) }), new TableRow({ children: PARTS.slice(4).map(tile) })]);
}

function cover(P, charts) {
  const C = P.C;
  const navy = P.cell([
    P.para("MOTOR PORTFOLIO MANAGEMENT  |  SELF-STUDY", { bold: true, size: 15, color: C.gold, spacing: 20, after: 360 }),
    P.para("Motor Portfolio", { bold: true, size: 60, color: C.white, after: 0 }),
    P.para("Management", { bold: true, size: 60, color: C.white, after: 0 }),
    P.para("Cram Sheet", { bold: true, size: 60, color: C.white, after: 200 }),
    new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.gold, space: 1 } }, spacing: { after: 200 }, children: [] }),
    P.para("A year with the Tiny Book", { bold: true, size: 30, color: C.gold, after: 60 }),
    P.para("Companion to the 16-episode film-style course", { size: 19, color: C.white, after: 160 }),
    P.para("*Every formula, worked number, decision and trap from the course, for revision before an exam, an interview or a portfolio review.*", { size: 19, color: C.band, after: 0 }),
  ], { w: P.PAGE_W, fill: C.navy, margins: { top: 500, bottom: 500, left: 500, right: 500 } });
  return [P.table([P.PAGE_W], [new TableRow({ children: [navy] })]), P.para("", { after: 200 }),
    P.para("SEVEN PARTS AND A FORMULA SHEET", { bold: true, size: 17, color: C.navy, after: 80 }), partsGrid(P),
    image(path.join(charts, "journey.png"), 7.0), P.para("", { after: 300 }),
    P.para("[Your name]", { size: 22, color: C.muted, after: 60 }),
    new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.muted, space: 1 } }, spacing: { after: 80 }, children: [] }),
    P.para("Write your name above. Keep this sheet with your course notes.", { size: 15, color: C.muted })];
}

function welcome(P, charts, episodes) {
  const C = P.C;
  const key = P.box({ box: "key", title: "HOW TO USE THIS CRAM SHEET", body: [], blocks: [{ bullets: [
    "Read one episode at a time, then cover the **TRY IT** answers and work them out yourself.",
    "Each episode has its ideas in two columns, then **Key terms** and a short **Check yourself** quiz.",
    "Every number is the course's own: the **Tiny Book** (8,500 policies, four segments, 5,150,000 of premium), its scenarios and each episode's figures.",
    "The last pages are a **formula sheet**, the Tiny Book at a glance, and space for notes.",
    "The Tiny Book, its partners and rivals are invented for teaching. Market rules are shown with their market and date, as of 2026-12.",
  ] }] }, P.PAGE_W, (b, w) => P.bullets(b.bullets));
  const ws = [1500, 3000, 4678, 1000];
  const line = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
  const row = (cells, head) => new TableRow({ children: cells.map((t, i) => P.cell([P.para(String(t), { size: 17, bold: head || i === 0, color: head ? C.white : C.ink, after: 0 })],
    { w: ws[i], fill: head ? C.navy : undefined, margins: { top: 50, bottom: 50, left: 100, right: 100 }, borders: { top: P.NONE, left: P.NONE, right: P.NONE, bottom: line } })) });
  const rows = [row(["Episode", "Station", "What you will revise", "Page"], true),
    ...episodes.map((e) => row([`EPISODE ${e.episode}`, e.station, e.in_this_chapter.join("; "), PAGES[`ep${e.episode}`] || ""])),
    row(["EXTRAS", "Formula sheet", "Every formula, the Tiny Book at a glance, notes", PAGES.formulas || ""])];
  const legend = Object.values(P.BOX).map((b, i) => P.cell([P.para(b.label, { bold: true, size: 15, color: b.line, after: 20 }), P.para(["The big point", "Worth learning by heart", "Real numbers from the course", "A classic mistake", "Self-check, answer below"][i], { size: 16, after: 0 })],
    { w: P.PAGE_W / 5, fill: b.fill, borders: { top: P.NONE, bottom: P.NONE, right: P.NONE, left: { style: BorderStyle.SINGLE, size: 30, color: b.line } } }));
  return [new Paragraph({ children: [new PageBreak()] }), banner(P, "Welcome and contents", "Sixteen episodes of motor portfolio management, condensed for quick revision"), P.para("", { after: 120 }),
    ...key, P.para("**Your learning journey**", { size: 22, color: C.navy, before: 120 }), image(path.join(charts, "journey.png"), 7.0),
    P.para("You start with **the job and the book's numbers** (Part 1: the P&L, MI and the volume funnel), then **price, mix and claims** (Part 2), the **market and underwriting rules** (Part 3), **distribution and the levers** you pull (Part 4), **plans and customer value** (Part 5), **reinsurance, capital and governance** (Part 6), and finish with **what is changing and the classic failures** (Part 7)."),
    P.para("**Contents**", { size: 22, color: C.navy, before: 120 }), P.table(ws, rows), P.para("", { after: 120 }),
    P.para("**How to read the boxes**", { size: 22, color: C.navy }), P.table(Array(5).fill(P.PAGE_W / 5), [new TableRow({ children: legend })])];
}

function formulaSheet(P, f) {
  const C = P.C;
  const ws = [2300, 4100, 3778];
  const line = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
  const row = (cells, head) => new TableRow({ cantSplit: true, tableHeader: head, children: cells.map((t, i) => P.cell([P.para(String(t), { size: 17, bold: head || i === 0, color: head ? C.white : C.ink, after: 0, keepNext: head })],
    { w: ws[i], fill: head ? C.navy : undefined, margins: { top: 50, bottom: 50, left: 100, right: 100 }, borders: { top: P.NONE, left: P.NONE, right: P.NONE, bottom: line } })) });
  const out = [new Paragraph({ children: [new PageBreak()] }), banner(P, "Formula sheet", "Every formula from the course, with the course's own numbers"), P.para("", { after: 120 })];
  for (const group of f.groups) {
    out.push(P.para(`**${group.name}**`, { size: 21, color: C.navy, before: 100, keepNext: true }));
    out.push(P.table(ws, [row(["Idea", "Formula or rule", "Example from the course"], true), ...group.rows.map((r) => row(r, false))]));
  }
  out.push(P.para("**The Tiny Book at a glance**", { size: 21, color: C.navy, before: 200, keepNext: true }), ...P.smallTable(f.tiny_book, P.PAGE_W));
  out.push(new Paragraph({ children: [new PageBreak()] }), P.para("**Notes**", { size: 22, color: C.navy }));
  const ruled = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
  out.push(P.table([P.PAGE_W], Array.from({ length: 30 }, () => new TableRow({ height: { value: 440, rule: "atLeast" }, children: [P.cell([P.para("", { after: 0 })], { w: P.PAGE_W, borders: { top: P.NONE, left: P.NONE, right: P.NONE, bottom: ruled } })] }))));
  return out;
}

module.exports = { cover, welcome, formulaSheet };

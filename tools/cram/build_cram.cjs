/**
 * build_cram.js — build the Motor Portfolio Management cram sheet (Word) from design/cram/*.json,
 * in the style of the Motor Pricing cram sheet template. Run tools/cram/charts.py first.
 * Usage: node tools/cram/build_cram.cjs [out.docx]
 *
 * design/cram/epNN.json: { episode, title, station, subtitle, in_this_chapter: [3],
 *   columns: [[block...], [block...]], key_terms: [[term, definition] x6], check: [{q, options[3]} x3], answers }
 * Optional per episode: formulas: [[idea, formula or rule, example from the course] ...] for the formula sheet.
 * block: {h} | {p} | {bullets: []} | {box: key|remember|worked|watch|try, title?, body: [], answer?, blocks?}
 *        | {chart: {id, type, ...}} | {table: {header, rows, widths?}}
 * design/cram/front.cjs: cover, parts, welcome, journey text. design/cram/formulas.json: formula sheet.
 */

const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, TableRow, Header, Footer, PageNumber, AlignmentType,
  LevelFormat, BorderStyle, PageBreak, ImageRun, SectionType, ColumnBreak,
} = require("docx");
const P = require("./cram_parts.cjs");

const ROOT = path.resolve(__dirname, "..", "..");
const DIR = path.join(ROOT, "design", "cram");
const CHARTS = path.join(__dirname, "out", "charts");
const { C, COL_W, GAP, PAGE_W, NONE, cell, table, para, runs } = P;

function render(b, width) {
  if (b.h) return [P.heading(b.h)];
  if (b.p) return [para(b.p)];
  if (b.bullets) return P.bullets(b.bullets);
  if (b.box) return P.box(b, width, render);
  if (b.chart) return [P.chart(b.chart, CHARTS, width)];
  if (b.table) return P.smallTable(b.table, width);
  if (b.colbreak) return [new Paragraph({ children: [new ColumnBreak()], spacing: { after: 0 } })];
  throw new Error(`unknown block ${JSON.stringify(b).slice(0, 80)}`);
}

function band(e) {
  const w1 = 1280;
  const rest = PAGE_W - w1;
  const third = Math.floor(rest / 3);
  const ticks = e.in_this_chapter.map((t, i) => cell([para(`✓ ${t}`, { size: 17, after: 0 })], { w: i === 2 ? rest - 2 * third : third, fill: C.paleBlue }));
  return table([w1, third, third, rest - 2 * third], [
    new TableRow({ children: [
      cell([para("EPISODE", { bold: true, size: 15, color: C.band, align: AlignmentType.CENTER, after: 0 }),
        para(String(e.episode), { bold: true, size: 52, color: C.white, align: AlignmentType.CENTER, after: 0 })], { w: w1, fill: C.blue, margins: { top: 140, bottom: 120, left: 80, right: 80 } }),
      cell([para(`${e.station} · ${e.title}`, { bold: true, size: 32, color: C.white, after: 40 }), para(`*${e.subtitle}*`, { size: 19, color: C.band, after: 0 })],
        { w: rest, span: 3, fill: C.navy, margins: { top: 200, bottom: 160, left: 240, right: 200 } }),
    ] }),
    new TableRow({ children: [cell([para("IN THIS CHAPTER", { bold: true, size: 15, color: C.white, after: 0 })], { w: w1, fill: C.blue }), ...ticks] }),
  ]);
}

/** The two-column body: both lists of blocks in reading order, flowing newspaper-style across the
 *  two columns and balanced at the section end ({"colbreak": true} forces a new column). */
function columns(e) {
  return e.columns.flat().flatMap((b) => render(b, COL_W));
}

function keyTerms(e) {
  const half = PAGE_W / 2;
  const line = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
  const rows = [new TableRow({ cantSplit: true, children: [cell([new Paragraph({ keepNext: true, children: [...runs("KEY TERMS", { bold: true, size: 17, color: C.white }), ...runs("   word-for-word from the course", { bold: true, size: 15, color: C.band })] })], { w: PAGE_W, span: 2, fill: C.navy })] })];
  for (let i = 0; i < e.key_terms.length; i += 2) {
    rows.push(new TableRow({ cantSplit: true, children: [0, 1].map((k) => {
      const t = e.key_terms[i + k];
      return cell([para(t ? `**${t[0]}** ${t[1]}` : "", { size: 17, after: 0, keepNext: i === 0 })], { w: half, borders: { top: NONE, left: NONE, right: NONE, bottom: line }, margins: { top: 60, bottom: 60, left: 140, right: 140 } });
    }) }));
  }
  return table([half, half], rows);
}

function check(e) {
  const w = Math.floor(PAGE_W / 3);
  const ws = [w, w, PAGE_W - 2 * w];
  return table(ws, [
    new TableRow({ cantSplit: true, children: [cell([para("CHECK YOURSELF", { bold: true, size: 17, color: C.white, after: 0, keepNext: true })], { w: PAGE_W, span: 3, fill: C.blue })] }),
    new TableRow({ cantSplit: true, children: e.check.map((q, i) => cell([para(`**${i + 1}. ${q.q}**`, { size: 17, after: 60, keepNext: true }),
      para(q.options.map((o, k) => `${"abc"[k]}) ${o}`).join("   "), { size: 16, color: C.muted, after: 0, keepNext: true })], { w: ws[i], fill: C.tryBlue })) }),
    new TableRow({ children: [cell([para(`Answers: ${e.answers}`, { size: 15, color: C.muted, after: 0 })], { w: PAGE_W, span: 3, fill: C.tryBlue })] }),
  ]);
}

/** A chapter as three sections: the band (new page), the two-column body, then terms and quiz. */
function chapter(e) {
  return [
    { type: SectionType.NEXT_PAGE, cols: 1, children: [band(e), para("", { after: 60 })] },
    { type: SectionType.CONTINUOUS, cols: 2, children: columns(e) },
    { type: SectionType.CONTINUOUS, cols: 1, children: [para("", { after: 60, keepNext: true }), keyTerms(e), para("", { after: 0, size: 6, keepNext: true }), check(e)] },
  ];
}

const front = require(path.join(DIR, "front.cjs"));
const episodes = fs.readdirSync(DIR).filter((f) => /^ep\d\d\.json$/.test(f)).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
const formulas = JSON.parse(fs.readFileSync(path.join(DIR, "formulas.json"), "utf8"));

const parts = [
  { type: SectionType.NEXT_PAGE, cols: 1, first: true, children: [...front.cover(P, CHARTS), ...front.welcome(P, CHARTS, episodes)] },
  ...episodes.flatMap(chapter),
  { type: SectionType.NEXT_PAGE, cols: 1, children: front.formulaSheet(P, { ...formulas, groups: [...(formulas.groups || []), ...episodes.filter((e) => e.formulas).map((e) => ({ name: `Episode ${e.episode} · ${e.station}`, rows: e.formulas }))] }).slice(1) },
];

const header = new Header({ children: [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.rule, space: 4 } }, spacing: { after: 120 },
  children: [new TextRun({ text: "Motor portfolio management", bold: true, size: 16, color: C.navy, font: "Arial" }), new TextRun({ text: "  ·  The Tiny Book  ·  Cram sheet", size: 16, color: C.muted, font: "Arial" })] })] });
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
  new TextRun({ text: "Personal study notes  |  Page ", size: 15, color: C.muted, font: "Arial" }), new TextRun({ children: [PageNumber.CURRENT], size: 20, color: C.navy, font: "Arial" })] })] });

const doc = new Document({
  creator: "Motor portfolio management course", title: "Motor Portfolio Management Cram Sheet",
  styles: { default: { document: { run: { font: "Arial", size: 19, color: C.ink } } } },
  numbering: { config: [{ reference: "cram-bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 300, hanging: 220 } }, run: { color: C.blue } } }] }] },
  sections: parts.map((s) => ({
    properties: { type: s.type, titlePage: Boolean(s.first), column: { count: s.cols, space: GAP, equalWidth: true },
      page: { size: { width: 11906, height: 16838 }, margin: { top: 700, bottom: 700, left: 864, right: 864, header: 400, footer: 400 } } },
    headers: { default: header, first: new Header({ children: [new Paragraph("")] }) },
    footers: { default: footer, first: new Footer({ children: [new Paragraph("")] }) }, children: s.children })),
});

const out = process.argv[2] || path.join(__dirname, "out", "Motor_Portfolio_Cram_Sheet.docx");
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log(`wrote ${out}: ${episodes.length} episodes`); });

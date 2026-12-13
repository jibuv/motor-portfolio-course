/**
 * cram_parts.cjs — the building blocks of the cram sheet, in the template's style
 * (Motor_Pricing_Cram_Sheet.docx): text runs with **bold** and *italic*, column headings with a
 * gold rule, bullets, the five coloured boxes, charts, small tables, the chapter band, the
 * two-column body, KEY TERMS and CHECK YOURSELF.
 */

const fs = require("fs");
const path = require("path");
const {
  Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  ImageRun, AlignmentType, VerticalAlign, TableLayoutType, LineRuleType,
} = require("docx");

const C = {
  ink: "1E2128", muted: "6B7280", navy: "112D4E", blue: "2563A0", gold: "C49A42", rule: "D5DAE3",
  paleBlue: "EAF0F8", tryBlue: "E8F1FB", band: "C9D6E8", white: "FFFFFF",
};
const BOX = {
  key: { label: "KEY IDEA", fill: "EAF0F8", line: "112D4E" },
  remember: { label: "REMEMBER", fill: "FFF4DE", line: "C77D10" },
  worked: { label: "WORKED EXAMPLE", fill: "E7F4EC", line: "1F7A4D" },
  watch: { label: "WATCH OUT", fill: "FDECEA", line: "B42318" },
  try: { label: "TRY IT", fill: "E8F1FB", line: "2563A0" },
};
const PAGE_W = 10178; // A4 width 11906 minus 864 margins each side, in twips
const GAP = 400;
const COL_W = (PAGE_W - GAP) / 2;
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const BODY = 19;

/** Runs from text with **bold** and *italic* markers. */
function runs(text, o = {}) {
  const out = [];
  for (const part of String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
    if (!part) continue;
    const bold = part.startsWith("**");
    const ital = !bold && part.startsWith("*");
    const t = bold ? part.slice(2, -2) : ital ? part.slice(1, -1) : part;
    out.push(new TextRun({ text: t, bold: bold || o.bold, italics: ital || o.italics, size: o.size || BODY, color: o.color || C.ink, font: "Arial", characterSpacing: o.spacing }));
  }
  return out;
}

function para(text, o = {}) {
  return new Paragraph({ children: runs(text, o), alignment: o.align, keepLines: o.keepLines, spacing: { before: o.before ?? 0, after: o.after ?? 70, line: o.line ?? 264, lineRule: LineRuleType.AUTO }, keepNext: o.keepNext, indent: o.indent });
}

function heading(text) {
  return new Paragraph({ children: runs(text, { bold: true, size: 23, color: C.navy }), keepNext: true,
    spacing: { before: 120, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.gold, space: 2 } } });
}

function bullets(items) {
  return items.map((t) => new Paragraph({ children: runs(t), numbering: { reference: "cram-bullets", level: 0 }, spacing: { after: 40, line: 264, lineRule: LineRuleType.AUTO } }));
}

function cell(children, o = {}) {
  return new TableCell({
    children, width: { size: o.w, type: WidthType.DXA }, columnSpan: o.span,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    borders: o.borders || { top: NONE, bottom: NONE, left: NONE, right: NONE },
    margins: o.margins || { top: 80, bottom: 80, left: 140, right: 140 }, verticalAlign: o.valign,
  });
}

function table(widths, rows, o = {}) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
    layout: TableLayoutType.FIXED, borders: NO_BORDERS, rows });
}

/** A PNG chart sized to the column. */
function chart(spec, chartDir, width) {
  const file = path.join(chartDir, `${spec.id}.png`);
  const buf = fs.readFileSync(file);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const px = Math.round((width / 1440) * 96 * 0.94);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 90 },
    children: [new ImageRun({ type: "png", data: buf, transformation: { width: px, height: Math.round((px * h) / w) } })] });
}

/** A small table of rows (first row a header). */
function smallTable(spec, width) {
  const n = spec.header.length;
  const widths = spec.widths ? spec.widths.map((f) => Math.round(f * width)) : Array(n).fill(Math.floor(width / n));
  widths[n - 1] += width - widths.reduce((a, b) => a + b, 0);
  const line = { style: BorderStyle.SINGLE, size: 4, color: C.rule };
  const row = (cells, head) => new TableRow({ tableHeader: head, cantSplit: true, children: cells.map((t, i) => cell([para(String(t), { size: 17, bold: head, color: head ? C.white : C.ink, after: 0, keepNext: head })],
    { w: widths[i], fill: head ? C.navy : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 }, borders: { top: NONE, left: NONE, right: NONE, bottom: line } })) });
  return [table(widths, [row(spec.header, true), ...spec.rows.map((r) => row(r, false))]), para("", { after: 60 })];
}

/** One of the five coloured boxes. */
function box(b, width, render) {
  const k = BOX[b.box];
  const kids = [para(b.title || k.label, { bold: true, size: 15, color: k.line, spacing: 40, after: 40 })];
  for (const t of b.body || []) kids.push(para(t));
  if (b.answer) kids.push(para(`**Answer:** ${b.answer}`, { color: C.muted }));
  for (const inner of b.blocks || []) kids.push(...render(inner, width - 400));
  const thick = { style: BorderStyle.SINGLE, size: 36, color: k.line };
  return [table([width], [new TableRow({ cantSplit: true, children: [cell(kids, { w: width, fill: k.fill, borders: { top: NONE, bottom: NONE, right: NONE, left: thick }, margins: { top: 90, bottom: 60, left: 160, right: 140 } })] })]),
    para("", { after: 50, size: 8 })];
}

module.exports = { C, BOX, PAGE_W, COL_W, GAP, NONE, NO_BORDERS, runs, para, heading, bullets, cell, table, chart, smallTable, box };

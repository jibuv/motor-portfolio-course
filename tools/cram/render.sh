#!/bin/sh
# render.sh: draw charts, build the cram sheet, convert to PDF and page images for checking.
# Usage: sh tools/cram/render.sh <python with matplotlib>
set -e
cd "$(dirname "$0")/../.."
PY=${1:-python3}
$PY tools/cram/charts.py
node tools/cram/build_cram.cjs
cd tools/cram/out
zip -d Motor_Portfolio_Cram_Sheet.docx '*/' >/dev/null 2>&1 || true
python3 "$DOCX_SKILL/scripts/office/soffice.py" --headless --convert-to pdf Motor_Portfolio_Cram_Sheet.docx >/dev/null 2>&1
rm -f pg-*.jpg
pdftoppm -jpeg -r 70 Motor_Portfolio_Cram_Sheet.pdf pg 2>/dev/null
ls pg-*.jpg | wc -l
# Second pass: page numbers for the contents table.
cd ../../..
python3 tools/cram/pages.py tools/cram/out/Motor_Portfolio_Cram_Sheet.pdf
node tools/cram/build_cram.cjs
cd tools/cram/out
zip -d Motor_Portfolio_Cram_Sheet.docx '*/' >/dev/null 2>&1 || true
python3 "$DOCX_SKILL/scripts/office/soffice.py" --headless --convert-to pdf Motor_Portfolio_Cram_Sheet.docx >/dev/null 2>&1
rm -f pg-*.jpg
pdftoppm -jpeg -r 70 Motor_Portfolio_Cram_Sheet.pdf pg 2>/dev/null
ls pg-*.jpg | wc -l

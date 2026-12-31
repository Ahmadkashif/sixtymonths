/** Plain printed pages: headings, rows of answers, tables and signature lines. */
import { PDFDocument, type PDFFont, type PDFPage, StandardFonts, rgb } from "pdf-lib";

const swaps: Record<string, string> = { Ł: "L", ł: "l", Đ: "D", đ: "d", ı: "i", "\u00a0": " ", "\t": " ", "\n": " ", "\r": " " };
const winAnsi = /^[\x20-\x7e\xa1-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]$/;
/** The standard PDF fonts know western letters only. Others lose their accent, and anything else becomes a question mark that a person can fix. */
export const letters = (s: string) => [...s].map((c) => (winAnsi.test(c) ? c : swaps[c] ?? (() => { const base = c.normalize("NFD")[0]; return winAnsi.test(base) ? base : /\p{M}/u.test(c) ? "" : "?"; })())).join("");

const M = 54;
export const ink = rgb(0.09, 0.13, 0.27), soft = rgb(0.33, 0.37, 0.47), line = rgb(0.72, 0.76, 0.83), red = rgb(0.68, 0.17, 0.15);

export class Paper {
  pdf: PDFDocument; page!: PDFPage; y = 0;
  text: PDFFont; bold: PDFFont; foot: string; W: number; H: number; number = 0;
  constructor(pdf: PDFDocument, text: PDFFont, bold: PDFFont, foot: string, wide = false) { this.W = wide ? 792 : 612; this.H = wide ? 612 : 792; this.pdf = pdf; this.text = text; this.bold = bold; this.foot = letters(foot); this.newPage(); }
  static async start(foot: string, { wide = false, title }: { wide?: boolean; title: string }) {
    const pdf = await PDFDocument.create();
    pdf.setTitle(title); pdf.setLanguage("en-US");
    return new Paper(pdf, await pdf.embedFont(StandardFonts.Helvetica), await pdf.embedFont(StandardFonts.HelveticaBold), foot, wide);
  }
  newPage() {
    this.page = this.pdf.addPage([this.W, this.H]); this.y = this.H - M; this.number++;
    this.page.drawText(this.foot, { x: M, y: 30, size: 8, font: this.text, color: soft });
    const n = `Page ${this.number}`; this.page.drawText(n, { x: this.W - M - this.text.widthOfTextAtSize(n, 8), y: 30, size: 8, font: this.text, color: soft });
  }
  need(h: number) { if (this.y - h < 52) this.newPage(); }
  wrap(s: string, font: PDFFont, size: number, width: number) {
    const out: string[] = [];
    for (const para of s.split("\n")) {
      let row = "";
      for (let word of letters(para).split(" ")) {
        while (font.widthOfTextAtSize(word, size) > width) { // a word longer than the line, such as an address on the web
          let k = word.length; while (k > 1 && font.widthOfTextAtSize(word.slice(0, k), size) > width) k--;
          if (row) { out.push(row); row = ""; }
          out.push(word.slice(0, k)); word = word.slice(k);
        }
        const next = row ? `${row} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) > width) { out.push(row); row = word; } else row = next;
      }
      out.push(row);
    }
    return out;
  }
  write(s: string, { size = 10.5, bold = false, x = M, width, gap = 5, color = ink }: { size?: number; bold?: boolean; x?: number; width?: number; gap?: number; color?: typeof ink } = {}) {
    const font = bold ? this.bold : this.text;
    for (const row of this.wrap(s, font, size, width ?? this.W - M - x)) { this.need(size * 1.4); this.y -= size * 1.35; this.page.drawText(row, { x, y: this.y, size, font, color }); }
    this.y -= gap;
  }
  title(s: string, under?: string) { this.write(s, { size: 19, bold: true, gap: 3 }); if (under) this.write(under, { color: soft, gap: 8 }); }
  head(s: string) { this.need(60); this.y -= 10; this.write(s, { size: 12.5, bold: true, gap: 3 }); this.rule(); this.y -= 3; }
  rule() { this.page.drawLine({ start: { x: M, y: this.y }, end: { x: this.W - M, y: this.y }, thickness: 0.7, color: line }); }
  /** A question and its answer. A blank answer leaves a line to write on. */
  row(label: string, value: string) {
    const left = this.wrap(label, this.text, 9.5, 170), right = value ? this.wrap(value, this.bold, 10.5, this.W - 2 * M - 185) : [];
    const h = Math.max(left.length, right.length, 1) * 14 + 4;
    this.need(h); const top = this.y;
    left.forEach((r, i) => this.page.drawText(r, { x: M, y: top - 12 - i * 14, size: 9.5, font: this.text, color: soft }));
    right.forEach((r, i) => this.page.drawText(r, { x: M + 185, y: top - 12 - i * 14, size: 10.5, font: this.bold, color: ink }));
    if (!right.length) this.page.drawLine({ start: { x: M + 185, y: top - 14 }, end: { x: this.W - M, y: top - 14 }, thickness: 0.6, color: line });
    this.y = top - h;
  }
  /** Rows of columns. Widths are in points, and the last column takes what is left. */
  table(heads: string[], widths: number[], rows: string[][]) {
    const x = widths.reduce((l, w) => [...l, l.at(-1)! + w], [M]), room = (i: number) => (i < widths.length ? widths[i] : this.W - M - x[i]) - 10;
    const put = (cells: string[], font: PDFFont, color = ink) => {
      const parts = cells.map((c, i) => this.wrap(c, font, 9.5, room(i))), h = Math.max(...parts.map((p) => p.length)) * 12.5 + 7;
      if (this.y - h < 52) { this.newPage(); if (font !== this.bold) put(heads, this.bold, soft); }
      const top = this.y; parts.forEach((p, i) => p.forEach((r, k) => this.page.drawText(r, { x: x[i], y: top - 11 - k * 12.5, size: 9.5, font, color })));
      this.y = top - h; this.rule(); this.y -= 2;
    };
    this.need(60); put(heads, this.bold, soft); for (const r of rows) put(r, this.text);
    this.y -= 8;
  }
  tick(s: string, under = "") {
    this.need(under ? 40 : 18); this.page.drawRectangle({ x: M, y: this.y - 13, width: 9, height: 9, borderColor: soft, borderWidth: 0.9 });
    this.write(s, { x: M + 18, gap: under ? 0 : 6, bold: !!under }); if (under) this.write(under, { x: M + 18, gap: 8, color: soft });
  }
  sign(who: string) {
    this.need(58); this.y -= 34;
    this.page.drawLine({ start: { x: M, y: this.y }, end: { x: 370, y: this.y }, thickness: 0.7, color: ink });
    this.page.drawLine({ start: { x: 400, y: this.y }, end: { x: this.W - M, y: this.y }, thickness: 0.7, color: ink });
    this.page.drawText(letters(who), { x: M, y: this.y - 12, size: 9, font: this.text, color: soft });
    this.page.drawText("Date", { x: 400, y: this.y - 12, size: 9, font: this.text, color: soft });
    this.y -= 18;
  }
}

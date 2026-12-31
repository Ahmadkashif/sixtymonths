import { inflateSync } from "node:zlib";
import { PDFArray, PDFDocument, PDFRawStream, type PDFRef } from "pdf-lib";

/** The words drawn on each page, read back out of the file. Our own pages write plain hex strings in one encoding. */
export async function words(data: Uint8Array) {
  const pdf = await PDFDocument.load(data), win = new TextDecoder("windows-1252");
  return pdf.getPages().map((page) => {
    const c = page.node.Contents(), refs = c instanceof PDFArray ? c.asArray().map((r) => pdf.context.lookup(r as PDFRef)) : [c];
    const text = refs.map((s) => { const raw = (s as PDFRawStream).contents ?? new Uint8Array(); try { return inflateSync(raw).toString("latin1"); } catch { return Buffer.from(raw).toString("latin1"); } }).join("\n");
    return [...text.matchAll(/<([0-9A-F]+)> Tj/gi)].map((m) => win.decode(Buffer.from(m[1], "hex"))).join(" ");
  }).join("\n");
}

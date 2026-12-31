// Takes the website's pictures of the product from the sample workspace, with the server running: node tests/shots.mjs [folder]
// It also saves the two PDFs there. Their first pages are pictures on the home page:
//   pdftoppm -r 108 -f 1 -l 1 -png -singlefile comparison.pdf comparison   (and the same for worksheet)
import { mkdirSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "@playwright/test";
const base = process.env.APP_URL ?? "http://127.0.0.1:5202", out = process.argv[2] ?? "public/shots";
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined }), c = await b.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 }), p = await c.newPage();
const hide = () => p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await p.goto(base); await p.getByRole("button", { name: "Open the sample cases" }).first().click(); await p.waitForURL("**/app"); await hide();
/** Part of the screen, from the top left of the thing named, at the size the pages expect. */
const shot = async (name, at, width, height) => { await p.locator(at).evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 12)); await wait(400); const box = await p.locator(at).boundingBox(); await p.screenshot({ path: `${out}/${name}.png`, clip: { x: Math.floor(box.x) - 1, y: Math.floor(box.y) - 1, width, height } }); };
const tab = (name) => p.getByRole("tab", { name }).click();
await p.getByRole("link", { name: "Sample: Harold and Joan" }).click(); await p.getByRole("tab", { name: "Compare" }).waitFor(); await hide();
await shot("compare", ".routes-pane", 780, 560);
await p.locator(".things .nm", { hasText: "truck" }).click(); await p.locator(".facts-pane").evaluate((el) => { el.scrollTop = 0; const y = [...el.querySelectorAll(".part")].find((x) => x.textContent.includes("What they own")).getBoundingClientRect().top - el.getBoundingClientRect().top; el.scrollTop = y; }); await shot("facts", ".facts-pane", 432, 640);
await shot("window", "section:has(> #win)", 780, 600); await p.evaluate(() => scrollTo(0, 0));
await tab("Working"); await shot("working", ".routes-pane", 780, 520); await tab("Check and print"); await shot("print", ".routes-pane", 780, 560);
for (const [name, file] of [["Comparison for the family", "comparison"], ["Attorney's worksheet", "worksheet"]]) { const d = p.waitForEvent("download"); await p.getByRole("button", { name: `Download ${name}` }).click(); await (await d).saveAs(`${out}/${file}.pdf`); await wait(500); }
// The picture people see when they share a link to the site.
const q = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage(); await q.goto(base); await q.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await wait(400); await q.screenshot({ path: `${out}/share.png` });
await b.close();

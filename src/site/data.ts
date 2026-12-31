/** The made-up families on the public pages. */
import { type Facts, type Figure, figures, monthName, usd } from "@/engine";
import { answer } from "@/product/answer";
import { readDoc } from "@/product/doc";
import { factsOf } from "@/product/facts";
import { harold } from "@/product/seed";
import { examples } from "./examples";
export const gifts: Facts = factsOf(readDoc({ name: "Made-up person", state: "FL", start: "2027-02", a: { sex: "f", age: 84, income: 2150 }, admitted: "2027-01-10", cost: 10800, premium: 170, assets: [{ id: "sav", kind: "money", name: "Savings", value: 2000 }],
  gifts: [{ id: "g1", name: "Help with a granddaughter's condo", date: "2022-04-12", value: 70000 }, { id: "g2", name: "A roof for a son", date: "2023-08-03", value: 12000 }] }));
export const couple: Facts = factsOf(readDoc({ name: "Made-up couple", state: "FL", start: "2027-02", married: true, a: { sex: "f", age: 81, income: 1900 }, s: { sex: "m", age: 79, income: 1500 }, cost: 11200, premium: 180, shelter: 640, term: 48, assets: [{ id: "home", kind: "home", name: "Home", value: 330000, owner: "both", lives: "spouse" }, { id: "sav", kind: "money", name: "Savings", value: 260000, owner: "both" }] }));
export const step = () => { const a = answer(harold()); return { a, r: a.routes[0] }; };
const tidyUp = (s: string) => s.replace(/,/g, "").trim();
/** The manual's answer in the words of the page: sums with a dollar sign, months by name. */
const said = (s: string) => { const t = /month|day/.test(s) ? s : /\d{4}-\d/.test(s) ? s.replace(/(\d{4})-(\d+)/, (_, y, m) => monthName(Number(y) * 12 + Number(m) - 1)) : s.replace(/\d[\d,]*(\.\d+)?/g, (n) => usd(Number(n.replace(/,/g, "")))); return t[0].toUpperCase() + t.slice(1); };
export const tests = examples.map((e) => ({ state: e.state, at: e.at, about: e.about, answer: said(e.answer), right: tidyUp(e.ours()) === tidyUp(e.answer), simple: tidyUp(e.simple()) === tidyUp(e.answer) }));
export const score = { all: tests.length, right: tests.filter((t) => t.right).length, simple: tests.filter((t) => t.simple).length };
export const rows = (state: Figure["state"]) => figures.filter((f) => f.state === state);

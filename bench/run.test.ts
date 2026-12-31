/**
 * Compares the engine with the simple way: on the states' own worked examples, on the five families worked out by hand,
 * and on thousands of made-up families. Run with `npm run bench`. Writes docs/BENCHMARK.md.
 */
import { writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { compare, type Facts, longDay, places } from "@/engine";
import { asset, base, gift } from "@/site/blank";
import { score, tests } from "@/site/data";
import { simple } from "@/site/simple";
import { edna, harold, luis, nora, ruth } from "./families";

/** The same families every run. */
let seed = 20261231; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const pick = <T,>(l: readonly T[]) => l[Math.floor(rnd() * l.length)], sum = (a: number, b: number, step = 500) => Math.round((a + rnd() * (b - a)) / step) * step;
function family(i: number): Facts {
  const state = i % 2 ? "FL" : "VA", married = rnd() < 0.4, home = rnd() < 0.7, gifts = Array.from({ length: pick([0, 0, 1, 1, 2, 3]) }, (_, k) => gift(`${2021 + Math.floor(rnd() * 6)}-0${1 + Math.floor(rnd() * 9)}-15`, sum(5000, 60000), { id: `g${k}`, name: "Gift" }));
  const savings = sum(20000, 420000), admitted = `2026-${pick(["09", "10", "11", "12"])}-10`;
  return base({ state, place: state === "VA" ? pick(places).name : "", married, admitted, cost: sum(8000, 14000), premium: sum(0, 400, 10), a: { name: "", sex: pick(["m", "f"]), age: 70 + Math.floor(rnd() * 25), income: sum(900, 3000, 10) }, s: { name: "", sex: pick(["m", "f"]), age: 68 + Math.floor(rnd() * 25), income: sum(700, 2800, 10) }, gifts,
    held: married && state === "VA" ? savings + sum(0, 30000) : null, assets: [asset("money", "Savings", savings, { owner: "both" }), ...(home ? [asset("home", "Home", sum(120000, 500000), { back: true, lives: married ? "spouse" : "none", plan: pick(["keep", "listed"]) })] : []), ...(rnd() < 0.4 ? [asset("life", "Life insurance", sum(500, 12000), { face: sum(1000, 25000) })] : [])] });
}
test("benchmark", { timeout: 60_000 }, () => {
  const N = 4000, off = { none: 0, late: 0, early: 0, same: 0 }, gaps: number[] = []; let waited = 0, saved = 0, gifted = 0;
  for (let i = 0; i < N; i++) {
    const f = family(i), r = compare(f), s = r.routes[0], w = simple.wait(f);
    if (!s.ok) { off.none++; continue; }
    const d = w - s.wait; gaps.push(Math.abs(d)); if (d > 1) off.late++; else if (d < -1) off.early++; else off.same++;
    if (s.penalty.value || s.file > s.met) { gifted++; if (s.file > s.met) { waited++; saved += Math.max(0, d); } }
  }
  gaps.sort((a, b) => a - b); const pct = (n: number) => `${((n / N) * 100).toFixed(1)}%`;
  const hand = ([["A", "Ruth and Walter, Florida", ruth()], ["B", "Harold and Joan, Virginia", harold()], ["C", "Edna, Virginia, home listed for sale", edna("listed")], ["D", "Luis, Florida", luis()], ["E", "Nora, Virginia, care four years ahead", nora()]] as const).map(([k, n, f]) => { const s = compare(f).routes[0]; return `| ${k} | ${n} | ${s.ok ? longDay(s.pay) : "No date"} | ${s.ok ? s.wait.toFixed(1) : ""} | ${simple.wait(f).toFixed(1)} |`; });
  expect(score.right).toBe(score.all); expect(score.simple).toBeLessThan(score.right);
  writeFileSync("docs/BENCHMARK.md", `# Benchmark

Run it with \`npm run bench\`. Last run ${new Date().toLocaleDateString("en-CA")}.

"The simple way" is a short cut that we wrote for comparison, not another company's product (\`src/site/simple.ts\`): half of today's savings for the spouse, up to the most allowed; homes and cars never counted; every gift in the last 60 months divided by the monthly cost and rounded to one decimal; application in the first month the savings are low enough.

## 1. The states' own worked examples

${score.all} examples printed in the Florida and Virginia manuals, each run with the figures of its own year.

| State | Example | What it asks | The manual's answer | Ours | Simple way |
|---|---|---|---|---|---|
${tests.map((t) => `| ${t.state} | ${t.at} | ${t.about} | ${t.answer} | ${t.right ? "same" : "**different**"} | ${t.simple ? "same" : "**different**"} |`).join("\n")}
| **Same, of ${score.all}** | | | | **${score.right}** | **${score.simple}** |

**Read this with care.** We read our rules from the same manuals, so this shows that we understood them. It is not an independent check, and it does not show what a caseworker decides. We found no public set of real decisions with the facts behind them.

## 2. Five families worked out by hand first

The working is in [PAPER-CASES.md](PAPER-CASES.md). The first run got one of the five wrong (case C: a date after the home had begun to count). It was fixed, and the five are tests now.

| Case | Family | Spend down, our day | Months to it | Simple way, months |
|---|---|---|---|---|
${hand.join("\n")}

## 3. How often the short cut goes wrong

${N.toLocaleString("en-US")} made-up families, half in each state, all already in care. This compares two methods with each other. Our figure is not known to be right just because it differs, and the mix of families is ours, not a sample of real ones.

| The simple way's spend-down date is | Share of families |
|---|---|
| Within a month of ours | ${pct(off.same)} |
| More than a month later | ${pct(off.late)} |
| More than a month sooner | ${pct(off.early)} |
| A date, where the rules give none while the home is kept | ${pct(off.none)} |

- Where both give a date, the middle difference is ${gaps[Math.floor(gaps.length / 2)].toFixed(1)} months, and one family in ten is off by ${gaps[Math.floor(gaps.length * 0.9)].toFixed(1)} months or more.
- In ${waited.toLocaleString("en-US")} of the ${gifted.toLocaleString("en-US")} families with a gift that matters, waiting to file until a gift leaves the look-back gives an earlier day than filing at once. The simple way never sees that.
`);
});

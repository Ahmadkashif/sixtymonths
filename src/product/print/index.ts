/** The finished papers. */
import { type Figure, HORIZON, kinds, longDay, monthName, sources, stateNames, usd } from "../../engine/index.ts";
import { answer, type Answer, checkedStill, gapSays, headline, papersToBring, points, warnings } from "../answer.ts";
import { type Doc, missing, nameA, nameS, ready } from "../doc.ts";
import { say, sexes } from "../words.ts";
import { type Print, prints } from "./names.ts";
import { Paper, red } from "./paper.ts";
import { Oops } from "../../server/errors.ts";
export { prints };

const file = (d: Doc, what: string, ext: string) => `${d.name.normalize("NFKD").replace(/[^\w ]/g, "").trim().replace(/\s+/g, "-").toLowerCase().slice(0, 60) || "case"}-${what}.${ext}`;
const checked = (a: Answer) => (!a.d.review ? "Draft. No attorney has checked this version." : checkedStill(a) ? `Checked by ${a.d.review.by} on ${longDay(a.d.review.on)}.` : `Draft. The figures have changed since ${a.d.review.by} checked this on ${longDay(a.d.review.on)}.`);
const plan: Record<string, [string, string]> = {
  spend: ["Paying from savings until the limit is reached", "Savings pay for care each month. Medicaid is asked for once the assets are within the state's limit."],
  annuityS: ["An annuity that pays the spouse at home", "The amount over the limit buys an annuity that can't be cashed in. It pays the spouse the same sum every month. The state is named to be paid back from what is left if the spouse dies early."],
  annuityA: ["A gift, and an annuity that pays for care", "Part is given away, which brings a penalty. The rest buys an annuity that pays for care while the penalty runs."],
  trust: ["A trust that can't be undone", "Money goes into a trust that can never pay the applicant or the spouse. Nothing is filed for five years. Until then, care is paid from what was kept out."],
};
export const planOf = (a: Answer, id: string) => plan[id === "annuity" ? (a.d.married ? "annuityS" : "annuityA") : id];

export async function print(what: Print, d: Doc, firm: Figure[], today: string, office: string): Promise<{ name: string; type: string; data: Uint8Array | string }> {
  const a = answer(d, firm);
  if (what !== "papers" && a.blocked.length) throw new Oops(409, `There are no figures for ${monthName(a.start)}, so nothing was worked out: ${a.blocked.join(", ")}.`);
  if (what !== "papers" && !ready(d)) throw new Oops(409, `Fill in first: ${missing(d).join(", ")}.`);
  if (what === "months") return { name: file(d, "month-by-month", "csv"), type: "text/csv; charset=utf-8", data: months(a) };
  const made = `${office}. Made ${longDay(today)}.`;
  if (what === "family") return { name: file(d, "comparison", "pdf"), type: "application/pdf", data: await family(a, made) };
  if (what === "worksheet") return { name: file(d, "worksheet", "pdf"), type: "application/pdf", data: await worksheet(a, made) };
  return { name: file(d, "papers-to-bring", "pdf"), type: "application/pdf", data: await papers(a, made) };
}

function months(a: Answer) {
  const ok = a.routes.filter((r) => r.ok), cell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = [["First day of", ...ok.map((r) => `${r.name}: held by the family`)], ...Array.from({ length: HORIZON + 1 }, (_, t) => [monthName(a.start + t), ...ok.map((r) => r.series[t].toFixed(2))])];
  return `\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}

async function family(a: Answer, made: string) {
  const d = a.d, p = await Paper.start(made, { title: `Comparison of routes, ${d.name}` });
  p.title("Ways to pay for nursing home care", `${d.name}. ${stateNames[d.state]}. Counted from ${monthName(a.start)}.`);
  p.write(checked(a), { bold: true, color: checkedStill(a) ? undefined : red, gap: 6 });
  p.write("This compares what the state's published figures give for each route. It is for a talk with your attorney. It does not say what you should do, and only the state decides whether someone gets Medicaid.", { gap: 8 });
  p.table(["Where things stand", ""], [250], [
    ["Counted by Medicaid", usd(a.total)], ...(d.married ? [["The spouse at home may keep", usd(a.share)]] : []), ["The applicant may keep", usd(a.limit)], ["Over the limit", usd(a.excess)], ["Care costs more than income by", `${usd(Math.max(0, a.gap))} a month`]]);
  for (const r of a.routes) {
    const [name, about] = planOf(a, r.id);
    p.need(150); p.head(name); p.write(about, { gap: 6 });
    if (!r.ok) { p.write(`These figures give no date. ${r.why}`); continue; }
    p.write(`Medicaid could begin on ${longDay(r.pay)}`, { size: 13, bold: true, gap: 5 });
    if (r.short > 0) p.write(gapSays(a.start, r), { bold: true, color: red, gap: 6 });
    p.table(["What it means", ""], [250], points(a, r).map(([k, v]) => [k, v]));
    for (const w of warnings(r)) p.write(w, { gap: 6 });
  }
  const all = a.notes.flatMap((n) => (n.plain ? [n.plain] : []));
  if (all.length) { p.head("True of every route here"); for (const w of all) p.write(w); }
  const late = [...a.notes, ...a.routes.filter((r) => r.ok).flatMap((r) => r.notes)].filter((n) => n.level !== "note").length;
  p.head("Before you decide");
  p.write("The state changes its figures at least once a year. Prices, income and health change too, so every date here can move.");
  p.write("Not counted here: tax, interest, price rises, the spouse's own living costs, and what the state may ask back from an estate.");
  if (late) p.write(`Your attorney's worksheet lists ${late} point${late === 1 ? "" : "s"} to check for this case.`);
  return p.pdf.save();
}

async function worksheet(a: Answer, made: string) {
  const d = a.d, p = await Paper.start(made, { title: `Worksheet, ${d.name}` }), src = (c?: { source: keyof typeof sources; at: string }) => (c ? `${c.at}. ${sources[c.source].name.replace(/^(Florida ESS Program Policy Manual|Virginia Medical Assistance Eligibility Manual), /, "")}` : "");
  p.title(`Worksheet: ${d.name}`, `${[d.ref && `File ${d.ref}`, stateNames[d.state], d.state === "VA" && d.place].filter(Boolean).join(". ")}. Plan starts ${monthName(a.start)}.`);
  p.write(checked(a), { bold: true, color: checkedStill(a) ? undefined : red });
  if (d.review?.note) p.write(d.review.note);
  p.head("Facts used");
  const who = (x: Doc["a"]) => `${x.name ? `${x.name}, ` : ""}${say(sexes, x.sex).toLowerCase()} of ${x.age}, income ${usd(x.income)} a month`;
  for (const [k, v] of [["Applicant", who(d.a)], ...(d.married ? [["Spouse at home", who(d.s)]] : [["Married", "No"]]), ["First day in the nursing home", d.admitted ? longDay(d.admitted) : "Not given"], ["Private cost", `${usd(d.cost)} a month`], ["Health premiums", `${usd(d.premium)} a month`], ["Monthly gap", `${usd(d.cost)} + ${usd(d.premium)} - ${usd(d.a.income)} = ${usd(a.gap)}`], ...(d.rate ? [["Medicaid rate", `${usd(d.rate)} a day`]] : []), ...(d.married && d.state === "VA" ? [["Held on the first day of the month of admission", d.held === null ? "Not given" : usd(d.held)]] : [])] as [string, string][]) p.row(k, v);
  p.head("Assets");
  p.table(["Asset", "Counted", "Why"], [150, 80], a.counted.map((c) => [c.name, usd(c.counted), `${c.why}. ${src(c.cite)}`]));
  if (d.buys.length) p.table(["Bought first", "Cost"], [230], d.buys.map((b) => [b.name, usd(b.amount)]));
  p.write(`Counted ${usd(a.total)}. Allowed ${a.share ? `${usd(a.share)} + ` : ""}${usd(a.limit)}. ${headline(a)}.`, { bold: true });
  if (a.half !== null) p.write(`Spousal share: half of what was held at admission is ${usd(a.half)}, held between the least and most the state allows: ${usd(a.share)}.`);
  if (a.gifts.length) { p.head("Gifts"); p.table(["Gift", "Not made good", "Out of the look-back from"], [220, 100], a.gifts.map((g) => [`${g.name}, ${longDay(g.date)}`, usd(g.lost), g.ignored || monthName(g.clear)])); }
  for (const r of a.routes) {
    p.head(r.name);
    if (!r.ok) { p.write(`No date. ${r.why}`); continue; }
    p.write(`Medicaid could begin ${longDay(r.pay)}. Filed for ${monthName(a.start + r.file)}. ${usd(r.paid)} of care to pay first. ${usd(r.kept)} left.${r.short > 0 ? ` ${gapSays(a.start, r)}` : ""}`, { bold: true, gap: 6 });
    p.table(["Step", "Result", "Working and rule"], [140, 110], r.lines.map((l) => [l.name, l.amount, `${l.working}${l.cite ? `. ${src(l.cite)}` : ""}`]));
    for (const n of r.notes) p.tick(`${n.text}${n.cite ? ` (${src(n.cite)})` : ""}`);
  }
  if (a.back) { p.head("If every gift came back"); p.write(`${usd(a.back.value)} would count again and the penalty would go. Spending down would then reach ${longDay(a.back.pay)}, with ${usd(a.back.paid)} of care to pay first${a.back.short > 0 ? `, ${usd(a.back.short)} of it not covered by savings` : ""}.`); }
  if (a.notes.length) { p.head("To check in this case"); for (const n of a.notes) p.tick(`${n.text}${n.cite ? ` (${src(n.cite)})` : ""}`); }
  if (d.notes) { p.head("Notes"); p.write(d.notes); }
  p.head("Figures and where they were read");
  p.table(["Figure", "Amount", "Good until", "Source"], [165, 65, 90], a.figures.map((f) => [kinds[f.kind], usd(f.value), `${longDay(f.to)}${f.ours ? ", set by us" : ""}`, f.firm ? `Typed in by ${f.firm.by}: ${f.firm.source}` : `${f.where}. ${sources[f.source!].name}${f.draft ? ". Marked draft by the state" : ""}`]));
  p.write("Links"); for (const s of new Set(a.figures.flatMap((f) => (f.source ? [f.source] : [])))) p.write(sources[s].url, { size: 8.5, gap: 2 });
  p.y -= 8; p.write("Balances are at the first of each month. No interest, tax or price rises are counted. This worksheet is for an attorney's review and is not legal advice.");
  p.sign("Attorney");
  return p.pdf.save();
}

async function papers(a: Answer, made: string) {
  const d = a.d, p = await Paper.start(made, { title: `Papers to bring, ${d.name}` });
  p.title("Papers to bring", `${d.name}. ${nameA(d)}${d.married ? ` and ${nameS(d).replace("The spouse", "the spouse")}` : ""}.`);
  p.write(`The state looks back 60 months from the month of filing. For ${monthName(a.start)} that reaches ${monthName(a.start - 60)}.`);
  for (const g of papersToBring(a)) { p.head(g.head); for (const i of g.items) p.tick(i); }
  return p.pdf.save();
}

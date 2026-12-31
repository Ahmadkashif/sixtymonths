/** Says in words what changed between two versions of a case. */
import { longDay, monthName, monthOf, usd } from "../engine/index.ts";
import type { Doc } from "./doc.ts";
import { homePlans, kindsOf, livesList, ownersOf, say, sexes, stateList, treats } from "./words.ts";

const text = (s: string) => (s ? `"${s.length > 60 ? `${s.slice(0, 60)}...` : s}"` : "blank"), date = (s: string) => (s ? longDay(s) : "blank"), yes = (b: boolean) => (b ? "yes" : "no"), num = (n: number) => String(n);
export function describe(a: Doc, b: Doc): string[] {
  const out: string[] = [], set = (what: string, x: string, y: string) => { if (x !== y) out.push(`${what} changed from ${x} to ${y}`); };
  const each = <T extends { id: string; name: string }>(x: T[], y: T[], label: (t: T) => string, more: (p: T, q: T) => void) => {
    const old = new Map(x.map((t) => [t.id, t])), now = new Set(y.map((t) => t.id));
    for (const t of y) { const o = old.get(t.id); if (!o) out.push(`Added ${label(t)}`); else more(o, t); }
    for (const t of x) if (!now.has(t.id)) out.push(`Removed ${label(t)}`);
  };
  set("Name of the case", text(a.name), text(b.name)); set("File number", text(a.ref), text(b.ref)); set("State", say(stateList, a.state), say(stateList, b.state)); if (b.state === "VA" && a.state === "VA") set("City or county", text(a.place), text(b.place));
  set("Plan starts", monthName(monthOf(a.start)), monthName(monthOf(b.start))); set("Married", yes(a.married), yes(b.married));
  for (const [k, who] of [["a", "Applicant"], ["s", "Spouse"]] as const) { set(`${who}'s name`, text(a[k].name), text(b[k].name)); set(who, say(sexes, a[k].sex).toLowerCase(), say(sexes, b[k].sex).toLowerCase()); set(`${who}'s age`, num(a[k].age), num(b[k].age)); set(`${who}'s income`, usd(a[k].income), usd(b[k].income)); }
  set("First day in the nursing home", date(a.admitted), date(b.admitted));
  for (const [k, l] of [["cost", "Private monthly cost"], ["premium", "Health premiums"], ["rate", "Daily Medicaid rate"], ["shelter", "Housing cost of the spouse"]] as const) set(l, usd(a[k]), usd(b[k]));
  set("Held at admission", a.held === null ? "blank" : usd(a.held), b.held === null ? "blank" : usd(b.held)); set("Spouse pays utilities", yes(a.utilities), yes(b.utilities)); set("Four or more people at home", yes(a.large), yes(b.large));
  set("Months until papers are signed", num(a.sign), num(b.sign)); set("Months the annuity runs", num(a.term), num(b.term));
  for (const [k, l] of [["spend", "spending down"], ["annuity", "the annuity"], ["trust", "the trust"]] as const) set(`Fee for ${l}`, usd(a.fees[k]), usd(b.fees[k]));
  each(a.assets, b.assets, (t) => `${t.name}, ${usd(t.value)}`, (o, t) => {
    set("Asset", text(o.name), text(t.name)); const n = t.name; set(`${n}, kind,`, say(kindsOf, o.kind), say(kindsOf, t.kind)); set(`${n}, value,`, usd(o.value), usd(t.value)); set(`${n}, taken off,`, usd(o.debt), usd(t.debt)); set(`${n}, owner,`, say(ownersOf, o.owner), say(ownersOf, t.owner));
    set(`${n}, who lives there,`, say(livesList, o.lives), say(livesList, t.lives)); set(`${n}, plan,`, say(homePlans, o.plan), say(homePlans, t.plan)); set(`${n}, face value,`, usd(o.face), usd(t.face)); set(`${n}, year,`, num(o.year), num(t.year));
    for (const [k, l] of [["back", "means to go back"], ["special", "luxury or collectible"], ["pays", "pays out regularly"], ["cash", "can be cashed in whole"], ["fixed", "can't be undone"], ["earns", "brings in income"]] as const) set(`${n}, ${l},`, yes(o[k]), yes(t[k]));
    set(`${n}, how it counts,`, say(treats, o.treat), say(treats, t.treat)); set(`${n}, reason,`, text(o.why), text(t.why));
  });
  each(a.gifts, b.gifts, (t) => `the gift ${text(t.name)}, ${usd(t.value)} on ${date(t.date)}`, (o, t) => { set("Gift", text(o.name), text(t.name)); set(`${t.name}, date,`, date(o.date), date(t.date)); set(`${t.name}, value,`, usd(o.value), usd(t.value)); set(`${t.name}, came back,`, usd(o.got), usd(t.got)); set(`${t.name}, exempt because,`, text(o.exempt), text(t.exempt)); });
  each(a.buys, b.buys, (t) => `the purchase ${text(t.name)}, ${usd(t.amount)}`, (o, t) => { set("Purchase", text(o.name), text(t.name)); set(`${t.name}, cost,`, usd(o.amount), usd(t.amount)); });
  set("Notes", text(a.notes), text(b.notes));
  if (JSON.stringify(a.review) !== JSON.stringify(b.review)) out.push(b.review ? `Checked by ${b.review.by} on ${longDay(b.review.on)}` : "The attorney's check no longer stands");
  return out;
}

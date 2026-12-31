import type { Metadata } from "next";
import Link from "next/link";
import { CaseList, type Row } from "@/client/case/list";
import { monthName, monthOf, shortDay, stateNames } from "@/engine";
import { answer, checkedStill, whole } from "@/product/answer";
import { listCases } from "@/product/cases";
import { missing, ready } from "@/product/facts";
import { ownFigures } from "@/product/own-figures";
import { list } from "@/product/words";
import { pageWorkspace } from "@/server/page";

export const metadata: Metadata = { title: "Cases" };
export default async function Page() {
  const ws = await pageWorkspace(), firm = ownFigures(ws.data);
  const rows = listCases(ws.data).map(({ id, name, closed, doc: d }): Row => {
    const base = { id, name, closed, about: [stateNames[d.state], d.ref && `File ${d.ref}`, `Starts ${monthName(monthOf(d.start))}`].filter(Boolean).join(". "), checked: closed ? "Closed" : "Draft", good: false, say: "", routes: [] };
    // A closed case only shows its name, so a long history doesn't slow the list.
    if (closed) return base;
    const a = answer(d, firm), good = checkedStill(a);
    return { ...base, good, checked: good ? `Checked by ${d.review!.by}` : d.review ? "Figures changed since the check" : "Draft, not checked", say: a.blocked.length ? `No figures for ${monthName(a.start)}` : ready(d) ? "" : `Still needs ${list(missing(d))}`, routes: a.blocked.length || !ready(d) ? [] : a.routes.map((r) => ({ id: r.id, name: r.name, when: r.ok ? shortDay(r.pay) : "No date", paid: r.ok ? whole(r.paid - r.short) : "", gap: r.ok && r.short > 0 ? `${whole(r.short)} not covered, from ${monthName(a.start + r.dry)}` : "" })) };
  });
  return (
    <>
      <div className="case-top"><h1>Cases</h1><Link className="button" href="/app/new">Add a case</Link></div>
      {rows.length ? <><p className="soft">For each route: the day Medicaid could begin on these figures, and what savings pay for care before then.</p><CaseList rows={rows} /></> : <div className="panel empty"><h2>No cases yet</h2><p>Have the family&apos;s statements at hand, the nursing home&apos;s monthly price, and the date care began or is expected. Ten minutes is enough for a first comparison.</p><p><Link className="button" href="/app/new">Add a case</Link></p></div>}
    </>
  );
}

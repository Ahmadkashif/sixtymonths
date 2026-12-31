"use client";
import Link from "next/link";
import { useId, useState } from "react";
export type Row = { id: string; name: string; about: string; closed: boolean; checked: string; good: boolean; say: string; routes: { id: string; name: string; when: string; paid: string; gap: string }[] };
export function CaseList({ rows }: { rows: Row[] }) {
  const [find, setFind] = useState(""), [closed, setClosed] = useState(false), id = useId(), n = rows.filter((r) => r.closed).length, q = find.trim().toLowerCase(), shown = rows.filter((r) => r.closed === closed && `${r.name} ${r.about}`.toLowerCase().includes(q));
  return (
    <>
      {(rows.length > 5 || n > 0) && <div className="row find">{rows.length > 5 && <span className="row"><label htmlFor={id}>Find a case</label><input id={id} type="search" value={find} onChange={(e) => setFind(e.target.value)} /></span>}{n > 0 && <button type="button" className="linklike" aria-pressed={closed} onClick={() => setClosed(!closed)}>{closed ? "Show open cases" : `Show ${n} closed`}</button>}</div>}
      <ul className="cases-list">{shown.map((r) => <li key={r.id}><div><Link href={`/app/cases/${r.id}`}>{r.name}</Link><p className="small soft">{r.about}</p><span className={`mark ${r.good ? "good" : "draft"}`}>{r.checked}</span></div>
        {r.routes.length ? <dl>{r.routes.map((x) => <div key={x.id} className={x.id}><dt>{x.name}</dt><dd><b>{x.when}</b>{x.paid && <small>{x.paid} paid first</small>}{x.gap && <small className="gap">{x.gap}</small>}</dd></div>)}</dl> : <p>{r.say}</p>}</li>)}
        {!shown.length && <li><p>{find ? "No case matches that." : closed ? "No closed cases." : "Every case is closed."}</p></li>}</ul>
    </>
  );
}

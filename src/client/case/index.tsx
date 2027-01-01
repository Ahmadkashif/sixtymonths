"use client";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useMemo, useState } from "react";
import { type Cite, type Figure, kinds, longDay, monthName, type Note, type Route, sources, stateNames, usd } from "@/engine";
import { answer, type Answer, checkedStill, points } from "@/product/answer";
import type { Case } from "@/product/cases";
import type { Doc } from "@/product/doc";
import { factsOf, missing, ready } from "@/product/facts";
import { others } from "@/product/others";
import { type Print, printNames, prints } from "@/product/print/names";
import { list } from "@/product/words";
import { Do } from "../account-forms";
import { Text } from "../fields";
import { Lines } from "../lines";
import { Planner } from "../planner";
import { Routes } from "../routes";
import { Intake } from "./intake";
import { type Change, useCase } from "./save";

const tabs = [["compare", "Compare"], ["working", "Working"], ["figures", "Figures"], ["print", "Check and print"], ["changes", "Changes"]] as const;
export type Tab = (typeof tabs)[number][0];
type Item = { id: string; what: string; user_name: string; created_at: string };
const today = () => new Date().toLocaleDateString("en-CA");
export const At = ({ c }: { c?: Cite }) => (c ? <a className="cite" href={sources[c.source].url} target="_blank" rel="noreferrer" title={sources[c.source].name}>{c.at}<span className="hidden"> in {sources[c.source].name}, opens in a new tab</span></a> : null);
const Notes = ({ notes }: { notes: Note[] }) => <ul className="notes">{notes.map((n, i) => <li key={i} className={n.level}><b>{{ stop: "Stops the plan", check: "Check", note: "Note" }[n.level]}</b> {n.text} <At c={n.cite} /></li>)}</ul>;

export function CaseScreen({ item, keep, firm, start }: { item: Case; /** Why this person can't delete the case. Empty when they can. */ keep: string; firm: Figure[]; start: Tab }) {
  const f = useCase(item), d = f.doc, a = useMemo(() => answer(d, firm), [d, firm]), [tab, setTab] = useState<Tab>(start), [side, setSide] = useState<"facts" | "routes">(ready(d) ? "routes" : "facts"), [changes, setChanges] = useState<Item[] | "failed" | null>(null);
  const go = (t: Tab) => { setTab(t); window.history.replaceState(null, "", `?tab=${t}`); };
  const keys = (e: KeyboardEvent) => { const i = tabs.findIndex(([t]) => t === tab), n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null; if (n === null) return; e.preventDefault(); const t = tabs[(n + tabs.length) % tabs.length][0]; go(t); document.getElementById(`tab-${t}`)?.focus(); };
  useEffect(() => { if (tab !== "changes") return; let off = false; void (async () => { await f.flush(); const out: { changes: Item[] } | null = await fetch(`/api/cases/${item.id}/changes`).then((r) => (r.ok ? r.json() : null)).catch(() => null); if (!off) setChanges(out?.changes ?? "failed"); })(); return () => { off = true; }; }, [tab, item.id, f.flush, f.doc]);
  const need = missing(d);
  return (
    <>
      <div className="case-top"><div><h1>{d.name}</h1><p className="soft">{[stateNames[d.state], d.ref && `File ${d.ref}`, `Plan starts ${monthName(a.start)}`].filter(Boolean).join(". ")}</p></div>
        <div className="row"><span className={`mark ${checkedStill(a) ? "good" : "draft"}`}>{checkedStill(a) ? `Checked by ${d.review!.by}` : d.review ? "Figures changed since the check" : "Draft, not checked"}</span><span role="status">{f.state === "saving" ? "Saving" : f.state === "saved" ? "Saved" : ""}</span>{!item.closed && <button type="button" className="quiet" onClick={f.undo}>Undo</button>}</div></div>
      {f.error && <p role="alert">{f.error} {f.state === "error" && <button type="button" className="linklike" onClick={() => void f.flush()}>Try saving again</button>}</p>}
      <div className="sides" role="group" aria-label="What to show"><button type="button" aria-pressed={side === "facts"} onClick={() => setSide("facts")}>Facts</button><button type="button" aria-pressed={side === "routes"} onClick={() => setSide("routes")}>Routes</button></div>
      <div className={`bench show-${side}`}>
        <section aria-label="Facts" className="facts-pane"><Intake d={d} r={a} change={f.change} /></section>
        <section aria-label="Routes" className="routes-pane">
          <div className="tabs" role="tablist" aria-label="This case" onKeyDown={keys}>{tabs.map(([t, name]) => <button key={t} id={`tab-${t}`} role="tab" type="button" aria-selected={tab === t} aria-controls="tab-panel" tabIndex={tab === t ? 0 : -1} onClick={() => go(t)}>{name}</button>)}</div>
          <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {a.blocked.length > 0 && tab !== "changes" && <div className="stop-box"><h2>No figures for {monthName(a.start)}</h2><p>{list(a.blocked)}. A plan can&apos;t start after a figure&apos;s last day, so nothing is worked out.</p><p>Choose an earlier month, or have an owner <Link href="/app/figures">add the figure with its source</Link>.</p></div>}
            {!a.blocked.length && !ready(d) && tab !== "changes" && <div className="stop-box wait"><h2>A few facts first</h2><p>Enter {list(need)}. The routes appear as soon as there is something to compare.</p></div>}
            {!a.blocked.length && (ready(d) || tab === "figures") && <>{tab === "compare" && <Compare a={a} firm={firm} need={need} />}{tab === "working" && <Working a={a} />}{tab === "figures" && <Figures a={a} />}</>}
            {tab === "print" && <Printing a={a} id={item.id} flush={f.flush} change={f.change} can={!a.blocked.length && ready(d)} />}
            {tab === "changes" && <div className="column"><p>Every change to this case. {item.closed ? "It is closed, so open it again before you undo a change." : <>&ldquo;Undo&rdquo; at the top takes back the newest one, then the one before it.</>} Once a case was checked or closed, a change you undo stays in this list.</p>{changes === "failed" && <p role="alert">The list did not load. Open this tab again to try once more.</p>}<ul className="changes">{Array.isArray(changes) && changes.map((h) => <li key={h.id}><p className="said">{h.what}</p><small className="soft">{h.user_name}, {new Date(h.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</small></li>)}</ul>{changes?.length === 0 && <p>No changes yet.</p>}
              <section className="panel"><h2>Finished with this case?</h2><p>Close it to move it off your list. Nothing is lost, and it no longer counts toward your plan.</p><div className="row"><Do path={`/api/cases/${item.id}`} method="PATCH" body={{ closed: !item.closed }} then="/app">{item.closed ? "Open it again" : "Close this case"}</Do>{!keep && <Do path={`/api/cases/${item.id}`} method="DELETE" confirm={`Delete ${d.name}? This can't be undone.`} then="/app">Delete</Do>}</div>{keep && <p className="soft">{keep}</p>}</section></div>}
          </div>
        </section>
      </div>
    </>
  );
}

function Compare({ a, firm, need }: { a: Answer; firm: Figure[]; need: string[] }) {
  const d = a.d, facts = useMemo(() => factsOf(d), [d]), spend = a.routes[0], [month, setMonth] = useState<number | null>(null), low = a.start + (spend.ok ? spend.met : a.care), high = a.start + 72, at = Math.min(high, Math.max(low, month ?? (spend.ok ? a.start + spend.file : low)));
  const more = others[d.state].filter((o) => !o.when || (o.when === "married" ? d.married : o.when === "gifts" ? d.gifts.length > 0 : d.assets.some((x) => x.kind === "home")));
  return (
    <div className="stack">
      <dl className="tally"><div><dt>Counted</dt><dd>{usd(a.total)}</dd></div>{d.married && <div><dt>Spouse may keep</dt><dd>{usd(a.share)}</dd></div>}<div><dt>Applicant may keep</dt><dd>{usd(a.limit)}</dd></div><div className="hot"><dt>Over the limit</dt><dd>{usd(a.excess)}</dd></div><div><dt>Care costs above income</dt><dd>{usd(Math.max(0, a.gap))} a month</dd></div></dl>
      {need.length > 0 && <p className="mark draft">Still blank: {list(need)}</p>}
      <Routes r={a} more={(x: Route) => <dl className="points">{points(a, x).filter(([k]) => !/before that day$|^Paid from savings|^Not covered|on that day$/.test(k)).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>} />
      {a.notes.length > 0 && <Notes notes={a.notes} />}
      <Lines r={a} />
      <section aria-labelledby="win"><h2 id="win">When to file</h2><p>Move the month of filing for the spend down route. A gift stops counting once it is more than 60 months old, and a penalty starts only when everything else is in order.</p><Planner facts={facts} firm={firm} month={at} onMonth={setMonth} from={low} last={high} cost={a.gap} since={a.start + a.care} have={a.total - d.fees.spend} least={a.excess} />
        {a.back && <p>If every gift that counts came back, {usd(a.back.value)} would count again and the penalty would go. Spending down would then reach {longDay(a.back.pay)}, with {usd(Math.round(a.back.paid))} of care to pay first{a.back.short > 0 && `, ${usd(Math.round(a.back.short))} of it not covered by savings`}.</p>}</section>
      <section aria-labelledby="also"><h2 id="also">Also in the rules, not worked out here</h2><ul className="also">{more.map((o) => <li key={o.name}><h3>{o.name}</h3><p>{o.text} <At c={o.cite} /></p></li>)}</ul></section>
    </div>
  );
}
function Working({ a }: { a: Answer }) {
  return (
    <div className="stack">
      <section><h2>What counts</h2><table className="table fold"><thead><tr><th>Asset</th><th className="num">Counted</th><th>Why</th></tr></thead><tbody>{a.counted.map((c) => <tr key={c.id}><td>{c.name}</td><td className="num">{usd(c.counted)}</td><td>{c.why} <At c={c.cite} /></td></tr>)}{a.d.buys.map((b) => <tr key={b.id}><td>{b.name}</td><td className="num">-{usd(b.amount)}</td><td>Bought first</td></tr>)}<tr className="total"><td>Total</td><td className="num">{usd(a.total)}</td><td>{usd(a.share + a.limit)} allowed</td></tr></tbody></table>
        {a.half !== null && <p>Half of what the couple held at admission is {usd(a.half)}. Kept between the least and most Virginia allows, the spouse&apos;s share is {usd(a.share)}.</p>}</section>
      {a.routes.map((r) => <section key={r.id} className={`route-work ${r.id}`}><h2>{r.name}</h2>{r.ok ? <><table className="table fold"><thead><tr><th>Step</th><th className="num">Result</th><th>Working and rule</th></tr></thead><tbody>{r.lines.map((l) => <tr key={l.name}><td>{l.name}</td><td className="num">{l.amount}</td><td>{l.working} <At c={l.cite} /></td></tr>)}</tbody></table><Notes notes={r.notes} /></> : <p>No date. {r.why}</p>}</section>)}
    </div>
  );
}
function Figures({ a }: { a: Answer }) {
  return (
    <div className="stack"><p>Every state figure this case used, where it was read, and the last day we use it. See <Link href="/app/figures">all figures</Link>.</p>
      <FigureTable rows={a.figures} /></div>
  );
}
export const FigureTable = ({ rows }: { rows: Figure[] }) => <table className="table fold figures"><thead><tr><th>Figure</th><th className="num">Amount</th><th>Used until, and source</th></tr></thead><tbody>{rows.map((f) => <tr key={`${f.state}${f.kind}${f.from}${f.firm?.on ?? ""}`}><td>{kinds[f.kind]}</td><td className="num">{usd(f.value)}</td><td><b>{longDay(f.to)}</b>{f.ours && ", an end we set because the source gives none"}. {f.firm ? `Typed in by ${f.firm.by} on ${longDay(f.firm.on)}: ${f.firm.source}` : <><a href={sources[f.source!].url} target="_blank" rel="noreferrer">{sources[f.source!].name}</a>, {f.where}. Dated: {sources[f.source!].dated}</>}{f.draft && <span className="mark draft">State&apos;s draft</span>}</td></tr>)}</tbody></table>;

function Printing({ a, id, flush, change, can }: { a: Answer; id: string; flush: () => Promise<boolean>; change: Change; can: boolean }) {
  const d: Doc = a.d, [busy, setBusy] = useState(""), [error, setError] = useState(""), [said, setSaid] = useState(""), [by, setBy] = useState(d.review?.by ?? ""), [note, setNote] = useState(d.review?.note ?? ""), still = checkedStill(a);
  const run = async (what: Print) => {
    setBusy(what); setError(""); setSaid("");
    try {
      if (!(await flush())) throw new Error("Your last change is not saved yet, so nothing was printed. Try again.");
      const res = await fetch(`/api/cases/${id}/print`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ what, today: today() }) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "That did not print. Try again.");
      const name = decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "case.pdf"), url = URL.createObjectURL(await res.blob()), el = document.createElement("a");
      el.href = url; el.download = name; el.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000); setSaid(`Saved ${name} to your downloads.`);
    } catch (e) { setError((e as Error).message); } finally { setBusy(""); }
  };
  return (
    <div className="stack printing">
      <section className="panel stack" aria-labelledby="check"><h2 id="check">Attorney&apos;s check</h2>
        {d.review ? <><p>{still ? <>Checked by <b>{d.review.by}</b> on {longDay(d.review.on)}. {d.review.note}</> : <>{d.review.by} checked this on {longDay(d.review.on)}, but a state figure or rule has changed since. The papers say &ldquo;draft&rdquo; until it is checked again.</>}</p><button type="button" className="quiet fit" onClick={() => change((c) => ({ ...c, review: null }))}>Take the check away</button></>
          : <><p>Until an attorney has checked it, every paper says &ldquo;draft&rdquo;. Changing a fact later takes the check away.</p><div className="grid"><Text label="Attorney" value={by} max={80} onChange={setBy} /><Text label="Note, printed on the worksheet" value={note} max={500} onChange={setNote} /></div><button type="button" className="button" disabled={!by.trim() || !can} onClick={() => change((c) => ({ ...c, review: { by: by.trim(), on: today(), note, seen: "" } }))}>Mark as checked</button></>}</section>
      <section aria-labelledby="out"><h2 id="out">Papers</h2><p role="alert">{error}</p><p role="status">{said}</p>
        <ul>{prints.map((p) => <li key={p}><div><h3>{printNames[p][0]}</h3><p>{printNames[p][1]}</p></div><button type="button" className="quiet" disabled={!!busy || (p !== "papers" && !can)} onClick={() => void run(p)}>{busy === p ? "Making it" : "Download"}<span className="hidden"> {printNames[p][0]}</span></button></li>)}</ul></section>
    </div>
  );
}

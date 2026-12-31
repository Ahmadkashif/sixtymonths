"use client";
import { useId, useState } from "react";
import { HORIZON, monthName, type Result, shortMonth, usd } from "@/engine";

const T = 14, B = 30, R = 14, r1 = (n: number) => Math.round(n * 10) / 10;
/** What the family holds each month on each route. */
export function Lines({ r }: { r: Result }) {
  const id = useId(), ok = r.routes.filter((x) => x.ok), [at, setAt] = useState<number | null>(null), [span, setSpan] = useState(HORIZON);
  if (!ok.length) return null;
  const t = at === null ? null : Math.min(at, span), say = t ?? 0;
  const top = Math.max(1000, ...ok.flatMap((x) => x.series.slice(0, span + 1))), unit = 10 ** Math.floor(Math.log10(top)), step = [0.2, 0.5, 1, 2].map((x) => x * unit).find((s) => top / s <= 5)!, max = Math.ceil(top / step) * step;
  /** One drawing for a laptop and one for a phone, so the words keep their size. */
  const plot = (W: number, H: number, L: number, ticks: number, only: string) => {
  const x = (t: number) => r1(L + (t / span) * (W - L - R)), y = (v: number) => r1(H - B - (v / max) * (H - T - B));
  const move = (clientX: number, el: Element) => { const b = el.getBoundingClientRect(); setAt(Math.max(0, Math.min(span, Math.round((((clientX - b.left) / b.width) * W - L) / (W - L - R) * span)))); };
    return (
      <svg className={only} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line chart. ${ok.map((o) => `${o.name}: ${usd(Math.round(o.series[0]))} at the start and ${usd(Math.round(o.series[span]))} after ${span / 12} years`).join(". ")}.`} onPointerMove={(e) => move(e.clientX, e.currentTarget)} onPointerDown={(e) => move(e.clientX, e.currentTarget)} onPointerLeave={() => setAt(null)}>
        {Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className={v ? "grid" : "base"} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v >= 1000 ? `$${(v / 1000).toLocaleString("en-US")}k` : `$${v}`}</text></g>)}
        {Array.from({ length: ticks }, (_, i) => Math.round((i / (ticks - 1)) * span)).map((m, i) => <text key={m} x={x(m)} y={H - 8} textAnchor={i === 0 ? "start" : i === ticks - 1 ? "end" : "middle"}>{shortMonth(r.start + m)}</text>)}
        {ok.map((o) => <path key={o.id} className={`line ${o.id}`} d={o.series.slice(0, span + 1).map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("")} />)}
        {ok.filter((o) => o.wait <= span).map((o) => <circle key={o.id} className={`dot ${o.id}`} cx={x(Math.ceil(o.wait))} cy={y(o.series[Math.ceil(o.wait)])} r="5" />)}
        {t !== null && <line className="cross" x1={x(t)} x2={x(t)} y1={T} y2={H - B} />}
      </svg>
    );
  };
  return (
    <figure className="lines">
      <figcaption className="row spread"><h3>What the family holds, month by month</h3><span className="row small" role="group" aria-label="Length of the chart">{[[24, "2 years"], [60, "5 years"], [120, "10 years"]].map(([n, w]) => <button key={n} type="button" className="quiet" aria-pressed={span === n} onClick={() => setSpan(n as number)}>{w}</button>)}</span></figcaption>
      {plot(760, 300, 62, 6, "plot-l")}{plot(340, 250, 48, 3, "plot-s")}
      <p className="line-key" id={id}><b>{monthName(r.start + say)}</b>{ok.map((o) => <span key={o.id}><i className={o.id} />{o.name} {usd(Math.round(o.series[say]))}</span>)}<span className="soft">Dots mark the day Medicaid could begin</span></p>
      <details><summary>The same as a table</summary><div className="scroll" tabIndex={0} role="region" aria-label="Money held, by year"><table className="table"><thead><tr><th>First day of</th>{ok.map((o) => <th key={o.id} className="num">{o.name}</th>)}</tr></thead><tbody>{Array.from({ length: 21 }, (_, i) => i * 6).map((m) => <tr key={m}><td>{monthName(r.start + m)}</td>{ok.map((o) => <td key={o.id} className="num">{usd(Math.round(o.series[m]))}</td>)}</tr>)}</tbody></table></div></details>
      <p className="small soft">Savings, gifts, trust money and annuity payments still to come, plus the spouse&apos;s allowance once it starts. No interest, tax, price rises or the spouse&apos;s own living costs.</p>
    </figure>
  );
}

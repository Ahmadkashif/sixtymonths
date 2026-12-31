"use client";
import { type CSSProperties, useId } from "react";
import { type Facts, type Figure, filingAt, longDay, monthName, monthOf, NAMES, monthsUntil, span, usd } from "@/engine";

/** A wall planner of months. The yellow part is the 60 months the state looks back over. Moving the month of filing moves it. */
export function Planner({ facts, firm, month, onMonth, last, from, cost, since, have, least = 0 }: { facts: Facts; firm?: Figure[]; month: number; onMonth: (m: number) => void; /** Last month that can be filed in. */ last: number; from: number; /** Monthly gap paid while waiting. */ cost: number; /** Month in which paying for care begins. */ since?: number; /** All the savings there are, when known. */ have?: number; /** What has to be spent whatever the date. */ least?: number }) {
  const id = useId(), f = filingAt(facts, month, firm); if (!f) return null;
  const pay = monthOf(f.pay), first = Math.floor((from - 60) / 12), end = Math.max(Math.floor(last / 12), Math.min(Math.floor(pay / 12), Math.floor(last / 12) + 3)), years = Array.from({ length: end - first + 1 }, (_, i) => first + i);
  const gifts = new Map<number, typeof f.gifts>(); for (const g of f.gifts) { const m = monthOf(g.date); gifts.set(m, [...(gifts.get(m) ?? []), g]); }
  const care = since ?? Math.max(from, facts.admitted ? monthOf(facts.admitted) : from), gap = Math.max(0, cost), paid = Math.max(least, gap * Math.max(0, month + monthsUntil(month, f.pay) - care)), short = have === undefined ? 0 : paid - have, hit = f.gifts.filter((g) => g.in);
  const kind = (m: number) => (gifts.has(m) ? (gifts.get(m)!.some((g) => g.in) ? "gift" : "gift out") : m === month ? "file" : m >= f.from && m < month ? "win" : m > month && m < pay ? "wait" : m >= pay ? "paid" : "");
  return (
    <div className="planner">
      <div className="sheet" style={{ "--years": years.length } as CSSProperties} aria-hidden="true">
        <span className="corner" />{NAMES.map((n) => <span key={n} className="mon">{n.slice(0, 3)}</span>)}
        {years.map((y) => [<span key={y} className="yr">{y}</span>, ...Array.from({ length: 12 }, (_, i) => { const m = y * 12 + i, can = m >= from && m <= last; return <span key={m} className={`cell ${kind(m)} ${can ? "can" : ""}`} onClick={can ? () => onMonth(m) : undefined} onPointerMove={can ? (e) => { if (e.buttons === 1) onMonth(m); } : undefined}>{m === month ? "File" : gifts.has(m) ? usdShort(gifts.get(m)!.reduce((n, g) => n + (facts.gifts.find((x) => x.id === g.id)?.value ?? 0), 0)) : m === pay && pay !== month ? "Pay" : ""}</span>; })])}
      </div>
      <div className="planner-side">
        <label htmlFor={id}>Month of filing: <b>{monthName(month)}</b></label>
        <input id={id} type="range" min={from} max={last} value={month} aria-valuetext={monthName(month)} onChange={(e) => onMonth(+e.target.value)} />
        <output htmlFor={id} className="planner-says">
          <p>The state looks back to {monthName(f.from)}. {hit.length ? `It finds ${hit.map((g) => `${g.name.toLowerCase()}, ${usd(g.lost)}`).join("; ")}.` : "It finds no gift that counts."}</p>
          <p className="big">{f.inside ? `Penalty of ${span(f.months, f.days)}` : "No penalty"}</p>
          <p>Earliest first day of Medicaid: <b>{longDay(f.pay)}</b>{cost > 0 && <>. From {monthName(care)} until then, <b>{usd(Math.round(paid))}</b> has to be paid first.</>}</p>
          {short >= 0.5 && have !== undefined && <p className="gap">Savings run out in {monthName(care + Math.floor(have / gap + 1e-9))}. They pay {usd(Math.round(have))}, and {usd(Math.round(short))} of care is not covered. Somebody else would have to pay it.</p>}
        </output>
        <ul className="key"><li className="win">Looked at</li><li className="gift">Gift that counts</li><li className="gift out">Gift that doesn&apos;t</li><li className="file">Filed</li><li className="wait">Penalty</li><li className="paid">Medicaid could pay</li></ul>
      </div>
    </div>
  );
}
const usdShort = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${Math.round(n)}`);

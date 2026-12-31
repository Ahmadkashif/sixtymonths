"use client";
import { type ReactNode, useState } from "react";
import { type Asset, type Gift, monthName, monthOf, placeOf, places, elsewhere, type Result, usd } from "@/engine";
import type { Doc } from "@/product/doc";
import { homePlans, kindsOf, livesList, ownersOf, sexes, stateList, treats } from "@/product/words";
import { Day, Money, Num, Pick, Text, Tick } from "../fields";
import type { Change } from "./save";

const newId = () => crypto.randomUUID().slice(0, 12);
export const startMonths = Array.from({ length: 24 }, (_, i) => { const m = 2027 * 12 + i; return [`${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`, monthName(m)] as const; });
const Part = ({ title, sum, open, children }: { title: string; sum: string; open?: boolean; children: ReactNode }) => <details className="part" open={open}><summary><h2>{title}</h2><span>{sum}</span></summary><div className="part-in">{children}</div></details>;
const starters: Partial<Asset>[] = [{ kind: "money", name: "Savings" }, { kind: "home", name: "Home" }, { kind: "retirement", name: "Retirement account" }, { kind: "car", name: "Car" }, { kind: "life", name: "Life insurance" }, { kind: "burialContract", name: "Prepaid burial contract" }];

export function Intake({ d, r, change }: { d: Doc; r: Result; change: Change }) {
  const FL = d.state === "FL", [made, setMade] = useState("");
  const set = (x: Partial<Doc>) => change((c) => ({ ...c, ...x })), person = (k: "a" | "s", x: Partial<Doc["a"]>) => change((c) => ({ ...c, [k]: { ...c[k], ...x } }));
  const asset = (id: string, x: Partial<Asset>) => change((c) => ({ ...c, assets: c.assets.map((a) => (a.id === id ? { ...a, ...x } : a)) })), gift = (id: string, x: Partial<Gift>) => change((c) => ({ ...c, gifts: c.gifts.map((g) => (g.id === id ? { ...g, ...x } : g)) }));
  const addAsset = (x: Partial<Asset>) => { const id = newId(); setMade(id); change((c) => ({ ...c, assets: [...c.assets, { id, kind: "money", name: "Savings", value: 0, debt: 0, owner: c.married ? "both" : "a", lives: x.kind === "home" && c.married ? "spouse" : "none", plan: "keep", back: true, year: 0, special: false, pays: false, cash: true, face: 0, fixed: true, earns: false, treat: "rule", why: "", ...x }] })); };
  const who = (k: "a" | "s", label: string) => <fieldset className="grid"><legend>{label}</legend><Text label="Name or initials" value={d[k].name} max={80} onChange={(name) => person(k, { name })} /><Pick label="Sex, for the state's life table" value={d[k].sex} options={sexes} onChange={(sex) => person(k, { sex })} /><Num label="Age" value={d[k].age} from={40} to={119} onChange={(age) => person(k, { age })} /><Money label="Income a month, before deductions" value={d[k].income} onChange={(income) => person(k, { income })} /></fieldset>;
  return (
    <div className="intake">
      <Part open title="Family" sum={`${FL ? "Florida" : "Virginia"}, ${d.married ? "married" : "not married"}`}>
        <div className="grid"><Text label="Name of the case" value={d.name} max={80} onChange={(name) => name && set({ name })} hint="A file number or initials will do" /><Text label="Your file number" value={d.ref} max={40} onChange={(ref) => set({ ref })} />
          <Pick label="State" value={d.state} options={stateList} onChange={(state) => set({ state })} />{!FL && <Pick label="City or county" value={d.place || elsewhere} options={places.map((p) => [p.name, p.name] as const)} onChange={(place) => set({ place })} hint={placeOf(d.place).north ? "Uses the Northern Virginia divisor" : "Uses the divisor for the rest of Virginia"} />}
          <Pick label="Plan starts" value={d.start} options={startMonths.some(([k]) => k === d.start) ? startMonths : [[d.start, monthName(monthOf(d.start))] as const, ...startMonths]} onChange={(start) => set({ start })} hint="Balances are as of the first of this month" /></div>
        <Tick label="Married, with the spouse living at home" value={d.married} onChange={(married) => set({ married })} />
        {who("a", "The person who needs care")}{d.married && who("s", "The spouse at home")}
      </Part>
      <Part open title="Care" sum={d.cost ? `${usd(d.cost)} a month` : "Not entered"}>
        <div className="grid"><Money label="Private cost a month" value={d.cost} blank onChange={(cost) => set({ cost })} /><Day label="First day in the nursing home" value={d.admitted} onChange={(admitted) => set({ admitted })} hint="Past or expected, for a stay of 30 days or more" />
          <Money label="Health insurance premiums a month" value={d.premium} onChange={(premium) => set({ premium })} /><Money label="Medicaid rate a day, if you know it" value={d.rate} blank onChange={(rate) => set({ rate })} hint={FL ? "Used to check the monthly share of cost" : "Needed when income is over the limit"} />
          {!FL && d.married && <Money label="What the couple held on the first of the month of admission" value={d.held} blank onChange={(held) => set({ held })} hint="Counted resources only. Virginia halves this sum" />}</div>
      </Part>
      <Part open title="What they own" sum={`${usd(r.total)} counted`}>
        {d.assets.length === 0 && <p>Add each account, the home, cars and policies. Each one shows whether it counts, and by which rule.</p>}
        <ul className="things">{d.assets.map((a) => { const c = r.counted.find((x) => x.id === a.id); return <li key={a.id}><details open={a.id === made}><summary><span className="nm">{a.name}</span><span className="sum">{usd(a.value)}</span><small>{c?.counted ? `${usd(c.counted)} counted. ` : "Not counted. "}{c?.why}</small></summary><AssetForm a={a} d={d} set={(x) => asset(a.id, x)} drop={() => change((n) => ({ ...n, assets: n.assets.filter((x) => x.id !== a.id) }))} /></details></li>; })}</ul>
        <div className="row adds" role="group" aria-label="Add something they own">{starters.map((s) => <button key={s.kind} type="button" className="quiet" onClick={() => addAsset(s)}>+ {s.name}</button>)}<button type="button" className="quiet" onClick={() => addAsset({ kind: "other", name: "Something else" })}>+ Something else</button></div>
      </Part>
      <Part open title="Gifts in the last five years" sum={d.gifts.length ? usd(r.gifts.reduce((n, g) => n + g.lost, 0)) : "None entered"}>
        <p className="small">Money or property given away, or sold for less than it was worth, since {monthName(r.start - 60)}.</p>
        <ul className="things">{d.gifts.map((g) => { const v = r.gifts.find((x) => x.id === g.id); return <li key={g.id}><details open={g.id === made}><summary><span className="nm">{g.name}</span><span className="sum">{usd(g.value)}</span><small>{v?.ignored ? v.ignored : v ? `Counts for filings before ${monthName(v.clear)}` : ""}</small></summary><div className="grid thing-form"><Text label="What was given, and to whom" value={g.name} max={80} onChange={(name) => name && gift(g.id, { name })} /><Day required label="Date" value={g.date} onChange={(date) => gift(g.id, { date })} /><Money label="Value then" value={g.value} blank onChange={(value) => gift(g.id, { value })} /><Money label="Paid for it, or since returned" value={g.got} onChange={(got) => gift(g.id, { got })} /><Text label="Exempt because" value={g.exempt} max={200} onChange={(exempt) => gift(g.id, { exempt })} hint="Leave blank if it isn't. Your reason is printed" /><button type="button" className="linklike" onClick={() => change((c) => ({ ...c, gifts: c.gifts.filter((x) => x.id !== g.id) }))}>Remove this gift</button></div></details></li>; })}</ul>
        <div className="row adds"><button type="button" className="quiet" onClick={() => { const id = newId(); setMade(id); change((c) => ({ ...c, gifts: [...c.gifts, { id, name: "Gift", date: `${Number(c.start.slice(0, 4)) - 1}-06-01`, value: 0, got: 0, exempt: "" }] })); }}>+ Gift</button></div>
      </Part>
      {d.married && <Part title="The spouse's housing" sum={`${usd(d.shelter)} a month`}><div className="grid"><Money label="Rent or mortgage, tax, insurance and condo fee, a month" value={d.shelter} onChange={(shelter) => set({ shelter })} /></div><Tick label="The spouse pays for heating, cooling or other utilities" value={d.utilities} onChange={(utilities) => set({ utilities })} />{!FL && <Tick label="Four or more people live at home" value={d.large} onChange={(large) => set({ large })} />}</Part>}
      <Part title="Choices to compare" sum={`Papers signed ${monthName(r.start + d.sign)}`}>
        <div className="grid"><Num label="Months until papers are signed" value={d.sign} from={0} to={36} onChange={(sign) => set({ sign })} />{d.married && <Num label="Months the spouse's annuity pays" value={d.term} from={1} to={360} onChange={(term) => set({ term })} hint="Not longer than the spouse's life expectancy" />}</div>
        <fieldset className="grid"><legend>Your fee for each route</legend><Money label="Spend down" value={d.fees.spend} onChange={(spend) => set({ fees: { ...d.fees, spend } })} /><Money label="Annuity" value={d.fees.annuity} onChange={(annuity) => set({ fees: { ...d.fees, annuity } })} /><Money label="Trust" value={d.fees.trust} onChange={(trust) => set({ fees: { ...d.fees, trust } })} /></fieldset>
        <fieldset><legend>Bought first, and not counted after</legend><p className="small">Repairs to the home, a prepaid burial contract, debts paid off.</p>
          {d.buys.map((b) => <div className="grid buy" key={b.id}><Text label="What" value={b.name} max={80} onChange={(name) => name && change((c) => ({ ...c, buys: c.buys.map((x) => (x.id === b.id ? { ...x, name } : x)) }))} /><Money label="Cost" value={b.amount} blank onChange={(amount) => change((c) => ({ ...c, buys: c.buys.map((x) => (x.id === b.id ? { ...x, amount } : x)) }))} /><button type="button" className="linklike" onClick={() => change((c) => ({ ...c, buys: c.buys.filter((x) => x.id !== b.id) }))}>Remove {b.name}</button></div>)}
          <button type="button" className="quiet" onClick={() => change((c) => ({ ...c, buys: [...c.buys, { id: newId(), name: "Repairs", amount: 0 }] }))}>+ Purchase</button></fieldset>
      </Part>
      <Part title="Notes" sum={d.notes ? "Written" : "None"}><Text label="Notes for the file" area value={d.notes} max={6000} onChange={(notes) => set({ notes })} hint="Printed on the attorney's worksheet only" /></Part>
    </div>
  );
}

function AssetForm({ a, d, set, drop }: { a: Asset; d: Doc; set: (x: Partial<Asset>) => void; drop: () => void }) {
  const FL = d.state === "FL", home = a.kind === "home";
  return (
    <div className="thing-form"><div className="grid">
      <Pick label="Kind" value={a.kind} options={kindsOf} onChange={(kind) => set({ kind })} /><Text label="Name" value={a.name} max={80} onChange={(name) => name && set({ name })} />
      <Money label={a.kind === "life" ? "Cash value" : "Value"} value={a.value} blank onChange={(value) => set({ value })} />
      {(home || a.kind === "land" || a.kind === "car" || a.kind === "retirement") && <Money label={a.kind === "retirement" ? "Penalty for taking it all out" : "Mortgage or loan"} value={a.debt} onChange={(debt) => set({ debt })} />}
      {d.married && <Pick label="Owner" value={a.owner} options={ownersOf} onChange={(owner) => set({ owner })} />}
      {home && <Pick label="Who lives there" value={a.lives} options={d.married ? livesList : livesList.filter(([k]) => k !== "spouse")} onChange={(lives) => set({ lives })} />}
      {home && <Pick label="Plan for it" value={a.plan} options={homePlans} onChange={(plan) => set({ plan })} />}
      {a.kind === "car" && <Num label="Model year" value={a.year} from={1900} to={2030} onChange={(year) => set({ year })} />}
      {a.kind === "life" && <Money label="Face value" value={a.face} blank onChange={(face) => set({ face })} />}</div>
      {home && FL && <Tick label="The applicant means to go back home" value={a.back} onChange={(back) => set({ back })} />}
      {a.kind === "car" && <Tick label="Luxury, customized or collectible" value={a.special} onChange={(special) => set({ special })} />}
      {a.kind === "retirement" && (FL ? <Tick label="Pays out regularly" value={a.pays} onChange={(pays) => set({ pays })} /> : <Tick label="The whole sum can be taken out" value={a.cash} onChange={(cash) => set({ cash })} />)}
      {a.kind === "burialContract" && <Tick label="It can't be undone" value={a.fixed} onChange={(fixed) => set({ fixed })} />}
      {a.kind === "land" && FL && <Tick label="It brings in income" value={a.earns} onChange={(earns) => set({ earns })} />}
      <div className="grid"><Pick label="How to count it" value={a.treat} options={treats} onChange={(treat) => set({ treat })} />{a.treat !== "rule" && <Text label="Your reason" value={a.why} max={300} onChange={(why) => set({ why })} hint="Printed beside the asset" />}</div>
      <button type="button" className="linklike" onClick={drop}>Remove {a.name}</button>
    </div>
  );
}

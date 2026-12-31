"use client";
import { useMemo, useState } from "react";
import { compare, type Facts, monthOf, type State, usd } from "@/engine";
import { Lines } from "../lines";
import { Planner } from "../planner";
import { Routes } from "../routes";

/** The opening scene: one made-up family, and the month of filing in the visitor's hand. */
export function Window({ facts }: { facts: Facts }) {
  const from = monthOf(facts.start), [month, setMonth] = useState(from);
  return <Planner facts={facts} month={month} onMonth={setMonth} from={from} last={from + 18} cost={facts.cost + facts.premium - facts.a.income} />;
}
const wait = [["2027-02", "Already in care"], ["2028-02", "In a year"], ["2032-02", "In five years"]] as const;
/** A made-up couple whose savings and start of care the visitor sets. Every number comes from the same engine as the product. */
export function Couple({ facts }: { facts: Facts }) {
  const [state, setState] = useState<State>("FL"), [savings, setSavings] = useState(260000), [when, setWhen] = useState<string>("2027-02");
  const r = useMemo(() => compare({ ...facts, state, admitted: `${when}-01`, held: state === "VA" && when === "2027-02" ? savings : null, assets: facts.assets.map((a) => (a.kind === "money" ? { ...a, value: savings } : a)) }), [facts, state, savings, when]);
  return (
    <div className="couple">
      <div className="ask"><fieldset className="seg"><legend>State</legend>{([["FL", "Florida"], ["VA", "Virginia"]] as const).map(([k, n]) => <label key={k}><input type="radio" name="state" checked={state === k} onChange={() => setState(k)} />{n}</label>)}</fieldset>
        <div className="field"><label htmlFor="sav">Savings: <b>{usd(savings)}</b></label><input id="sav" type="range" min={40000} max={900000} step={10000} value={savings} aria-valuetext={usd(savings)} onChange={(e) => setSavings(+e.target.value)} /></div>
        <fieldset className="seg"><legend>Care begins</legend>{wait.map(([k, n]) => <label key={k}><input type="radio" name="when" checked={when === k} onChange={() => setWhen(k)} />{n}</label>)}</fieldset></div>
      <div aria-live="polite"><Routes r={r} /></div>
      <Lines r={r} />
    </div>
  );
}

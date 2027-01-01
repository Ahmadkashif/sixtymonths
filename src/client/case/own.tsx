"use client";
import { figures, type Kind, kinds, type State } from "@/engine";
import { useState } from "react";
import { Field, Form } from "../form";
import { send } from "../send";
export function OwnFigureForm() {
  const [state, setState] = useState<State>("FL"), list = [...new Set(figures.filter((f) => f.state === state).map((f) => f.kind))] as Kind[];
  return <Form button="Add the figure" action={async (v) => { const value = Number(v.value.replace(/[$,\s]/g, "")); if (!(value > 0)) throw new Error("Use an amount in dollars, such as 10,775."); await send("/api/figures", { state, kind: v.kind, value, from: v.from, to: v.to, source: v.source, today: new Date().toLocaleDateString("en-CA") }); window.location.reload(); }}>
    <p data-part="field"><label htmlFor="own-state">State</label><select id="own-state" value={state} onChange={(e) => setState(e.target.value as State)}><option value="FL">Florida</option><option value="VA">Virginia</option></select></p>
    <p data-part="field"><label htmlFor="own-kind">Figure</label><select id="own-kind" name="kind">{list.map((k) => <option key={k} value={k}>{kinds[k]}</option>)}</select></p>
    <Field label="Amount" name="value" inputMode="decimal" maxLength={14} /><Field label="First day it applies" name="from" type="date" min="2027-01-01" /><Field label="Last day it applies" name="to" type="date" min="2027-01-01" /><Field label="Where you read it" name="source" maxLength={300} hint="Name of the document, its date and the page. It is printed on the worksheet." /></Form>;
}

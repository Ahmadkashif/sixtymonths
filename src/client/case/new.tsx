"use client";
import { Field, Form } from "../form";
import { send } from "../send";
import { startMonths } from "./intake";
export function NewCaseForm() {
  return <Form button="Add the case" action={async (v) => { const { case: c } = await send<{ case: { id: string } }>("/api/cases", { name: v.name, state: v.state, start: v.start, married: v.married === "yes" }); window.location.assign(`/app/cases/${c.id}`); }}>
    <Field label="Name of the case" name="name" maxLength={80} hint="A file number or initials will do." />
    <p data-part="field"><label htmlFor="new-state">State</label><select id="new-state" name="state" required defaultValue=""><option value="">Choose</option><option value="FL">Florida</option><option value="VA">Virginia</option></select><small>We cover these two so far.</small></p>
    <p data-part="field"><label htmlFor="new-start">Plan starts</label><select id="new-start" name="start" defaultValue={startMonths[0][0]}>{startMonths.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select><small>Balances will be as of the first of this month.</small></p>
    <p data-part="field"><label htmlFor="new-married">Is there a spouse at home?</label><select id="new-married" name="married" required defaultValue=""><option value="">Choose</option><option value="yes">Yes</option><option value="no">No</option></select></p></Form>;
}

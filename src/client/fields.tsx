"use client";
import { useEffect, useId, useState } from "react";

type Base = { label: string; value: string; onChange: (v: string) => void; hint?: string; hideLabel?: boolean; max?: number; area?: boolean; place?: string; money?: boolean; read?: (s: string) => string | null; wrong?: string };
/** A box that saves when the person leaves it. `read` turns what they typed into what we keep, or null when it can't be read. */
export function Text({ label, value, onChange, hint, hideLabel, read, wrong, max = 120, area, place, money }: Base) {
  const id = useId(), [text, setText] = useState(value), [bad, setBad] = useState(false);
  useEffect(() => { setText(value); setBad(false); }, [value]);
  const done = () => { const t = text.trim(), v = read ? read(t) : t; setBad(v === null); if (v !== null) { if (v !== value) onChange(v); else setText(value); } };
  const about = [hint && `${id}-h`, bad && `${id}-e`].filter(Boolean).join(" ") || undefined;
  const props = { id, value: text, maxLength: max, placeholder: place, className: money ? "sum" : undefined, inputMode: money ? ("decimal" as const) : undefined, "aria-label": hideLabel ? label : undefined, "aria-describedby": about, "aria-invalid": bad || undefined, onBlur: done, onChange: (e: { target: { value: string } }) => setText(e.target.value) };
  return <div className="field">{!hideLabel && <label htmlFor={id}>{label}</label>}{area ? <textarea {...props} /> : <input type="text" autoComplete="off" {...props} onKeyDown={(e) => { if (e.key === "Enter") done(); }} />}{hint && <small id={`${id}-h`}>{hint}</small>}{bad && <small id={`${id}-e`} role="alert">{wrong}</small>}</div>;
}
export function Pick<T extends string>({ label, value, options, onChange, hint, hideLabel }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; hint?: string; hideLabel?: boolean }) {
  const id = useId();
  return <div className="field">{!hideLabel && <label htmlFor={id}>{label}</label>}<select id={id} value={value} aria-label={hideLabel ? label : undefined} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{hint && <small id={`${id}-h`}>{hint}</small>}</div>;
}
const dollars = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
/** A sum of money. Takes "$12,400", "12400" and "12,400.50". */
export function Money({ value, onChange, blank, ...p }: Omit<Base, "value" | "onChange" | "read" | "wrong"> & { value: number | null; onChange: (n: number) => void; /** Show an empty box for 0. */ blank?: boolean }) {
  return <Text {...p} money value={value === null || (blank && !value) ? "" : dollars(value)} max={16} wrong="Use a sum in dollars, such as 12,400" read={(s) => { if (!s) return ""; if (!/^\$?\s*\d[\d,]*(\.\d{0,2})?$/.test(s)) return null; const n = Number(s.replace(/[$,\s]/g, "")); return n <= 1e9 ? dollars(n) : null; }} onChange={(s) => onChange(s ? Number(s.replace(/,/g, "")) : 0)} />;
}
export function Num({ value, onChange, from, to, ...p }: Omit<Base, "value" | "onChange" | "read" | "wrong"> & { value: number; onChange: (n: number) => void; from: number; to: number }) {
  return <Text {...p} max={5} value={value ? String(value) : from > 0 ? "" : "0"} wrong={`Use a whole number from ${from} to ${to}`} read={(s) => (/^\d+$/.test(s) && +s >= from && +s <= to ? String(+s) : null)} onChange={(s) => onChange(+s)} />;
}
/** A day. Saved when the person leaves the box, so typing a year doesn't save half of it. */
export function Day({ label, value, onChange, hint, hideLabel, required }: { label: string; value: string; onChange: (v: string) => void; hint?: string; hideLabel?: boolean; required?: boolean }) {
  const id = useId(), [day, setDay] = useState(value), [bad, setBad] = useState(false);
  useEffect(() => { setDay(value); setBad(false); }, [value]);
  const done = () => { if (day === value) { setBad(false); return; } if (day ? /^(19|20)\d\d-\d\d-\d\d$/.test(day) : !required) { setBad(false); onChange(day); } else setBad(true); };
  return <div className="field">{!hideLabel && <label htmlFor={id}>{label}</label>}<input id={id} type="date" min="1930-01-01" max="2060-12-31" value={day} aria-label={hideLabel ? label : undefined} aria-invalid={bad || undefined} aria-describedby={[hint && `${id}-h`, bad && `${id}-e`].filter(Boolean).join(" ") || undefined} onChange={(e) => setDay(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") done(); }} />{hint && <small id={`${id}-h`}>{hint}</small>}{bad && <small id={`${id}-e`} role="alert">Use a full date</small>}</div>;
}
export function Tick({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return <div className="tick"><input id={id} type="checkbox" checked={value} aria-describedby={hint ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.checked)} /><label htmlFor={id}>{label}</label>{hint && <small id={`${id}-h`}>{hint}</small>}</div>;
}

import type { ReactNode } from "react";
import { longDay, type Result, type Route, usd } from "@/engine";
import { gapSays, warnings } from "@/product/answer";

const wait = (r: Route) => { const m = Math.round(r.wait); return r.wait === 0 ? "From the start" : m < 1 ? "Within the first month" : m < 24 ? `${m} month${m === 1 ? "" : "s"} from the start` : `${(r.wait / 12).toFixed(1)} years`; };
/** The three routes side by side. Says when Medicaid could begin on these figures, never that someone will get it. */
export function Routes({ r, more }: { r: Result; more?: (x: Route) => ReactNode }) {
  const far = Math.max(12, ...r.routes.filter((x) => x.ok).map((x) => x.wait));
  return (
    <ol className="routes">{r.routes.map((x) => (
      <li key={x.id} className={`route ${x.id} ${x.ok ? "" : "none"}`}><h3>{x.name}</h3>
        {x.ok ? <><p className="soft">Medicaid could begin</p><p className="when">{longDay(x.pay)}</p>{x.short > 0 && <p className="gap">{gapSays(r.start, x)}</p>}
          <div className="run" aria-hidden="true"><i style={{ width: `${Math.round((x.wait / far) * 1000) / 10}%` }} /></div><p className="small soft">{wait(x)}</p>
          <p className="paid"><b>{usd(Math.round(x.paid - x.short))}</b> of care paid from savings first</p><p className="paid"><b>{usd(Math.round(x.kept))}</b> still held that day</p>{warnings(x).length > 0 && <ul className="warn">{warnings(x).map((w) => <li key={w}>{w}</li>)}</ul>}{more?.(x)}</>
          : <><p className="when">No date</p><p>{x.why}</p></>}
      </li>))}</ol>
  );
}

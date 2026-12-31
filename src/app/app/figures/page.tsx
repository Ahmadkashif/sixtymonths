import type { Metadata } from "next";
import { Do } from "@/client/account-forms";
import { FigureTable } from "@/client/case";
import { OwnFigureForm } from "@/client/case/own";
import { figures, kinds, longDay, stateNames, usd } from "@/engine";
import { listOwn } from "@/product/own-figures";
import { pageWorkspace } from "@/server/page";
export const metadata: Metadata = { title: "Figures" };
export default async function Page() {
  const ws = await pageWorkspace(), own = listOwn(ws.data), owner = ws.role === "owner";
  return (
    <div className="figures-app"><div><h1>State figures</h1><p>A plan can start in any month up to a figure's last day. After that a case says it has no figure, until the next one is read or an owner adds it. When a plan starts in time and runs past that day, the route says so beside its date.</p>
      {(["FL", "VA"] as const).map((s) => <section key={s}><h2>{stateNames[s]}</h2><FigureTable rows={figures.filter((f) => f.state === s)} /></section>)}</div>
      <aside><section className="panel stack"><h2>Your own figures</h2><p>Used before ours in every case here. They are marked with your name and source.</p>
        <ul className="changes">{own.map((f) => <li key={f.id}><p><b>{stateNames[f.state]}, {kinds[f.kind].toLowerCase()}: {usd(f.value)}</b></p><p className="small">{longDay(f.from_day)} to {longDay(f.to_day)}. {f.source}. Typed in by {f.user_name}.</p>{owner && <Do path={`/api/figures/${f.id}`} method="DELETE" confirm="Remove this figure? Cases that used it will change.">Remove</Do>}</li>)}</ul>{own.length === 0 && <p className="soft">None yet.</p>}
        {owner ? <OwnFigureForm /> : <p>Only an owner can add one.</p>}</section></aside></div>
  );
}

import type { Metadata } from "next";
import { FigureTable } from "@/client/case";
import { sources, stateNames } from "@/engine";
import { rows } from "@/site/data";
import { Site } from "@/site/frame";
export const metadata: Metadata = { title: "State figures for 2027", description: "The Florida and Virginia Medicaid nursing home figures we use, where each was read, and the last day we use it." };
export default function Page() {
  return <Site here="/figures"><div className="wrap page"><h1>State figures for 2027</h1><p className="lead">We opened each source on December 30 and 31, 2026. A plan can't start after a figure's last day. When a plan starts in time and runs past it, the route says so beside its date.</p>
    <nav aria-label="States" className="row jump">{(["FL", "VA"] as const).map((s) => <a key={s} href={`#${s}`}>{stateNames[s]}</a>)}<a href="#read">What we read</a></nav>
    {(["FL", "VA"] as const).map((s) => <section key={s} id={s} className="figure-page"><h2>{stateNames[s]}</h2>{s === "VA" && <p>Virginia&apos;s copy of the 2027 changes, transmittal DMAS-41, was still marked draft when we read it. Check the final one before you rely on those figures. Its utility amounts also differ from the manual. We use the manual&apos;s.</p>}<FigureTable rows={rows(s)} /></section>)}
    <section id="read" className="figure-page"><h2>What we read</h2><ul className="read">{Object.entries(sources).map(([k, s]) => <li key={k}><a href={s.url}>{s.name}</a><span>{s.dated}</span></li>)}</ul></section></div></Site>;
}

import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Couple, Window } from "@/client/site/try";
import { kinds, longDay, monthName, monthOf, usd } from "@/engine";
import { couple, gifts, rows, score, step } from "@/site/data";
import { Site, Start } from "@/site/frame";

const from = monthOf("2027-01"), months = 12;
export default function Page() {
  const { a, r } = step(), shelf = rows("FL").filter((f) => f.to >= "2027-01-01").map((f) => ({ ...f, a: Math.max(0, monthOf(f.from) - from), b: Math.min(months, monthOf(f.to) - from + 1) })).sort((x, y) => x.b - y.b || x.a - y.a);
  return (
    <Site>
      <section className="wrap opening"><h1>Which sixty months will the state look at?</h1>
        <div><p className="lead">Two gifts, one nursing home bill of {usd(gifts.cost)} a month. Move the month of filing and see what the state finds. Then lay spend down, annuity and trust side by side for your own client.</p><Start /></div></section>
      <section className="wrap" aria-label="A look-back window you can move"><Window facts={gifts} /><p className="small soft">A made-up person in Florida, on the state&apos;s January 2027 figures. For elder law attorneys in Florida and Virginia.</p></section>

      <section className="band sheet-band"><div className="wrap"><div className="split"><h2>Three routes, one couple, the same day</h2><p>She needs a nursing home at {usd(couple.cost)} a month. He is {couple.s.age} and stays in the house. Set what they saved and when care begins.</p></div><Couple facts={couple} /></div></section>

      <section className="wrap band working-band"><div><h2>No number without its working</h2><p>This is part of the worksheet for a made-up Virginia couple who gave a daughter {usd(30000)} in 2024. Each step carries the sum, the section of the manual, and a link to it.</p><p><Link prefetch={false} href="/how-it-works">See how a case goes</Link></p></div>
        <ol className="tape">{r.lines.slice(0, 5).map((l) => <li key={l.name}><span>{l.name}</span><b>{l.amount}</b><small>{l.working}{l.cite && <em>{l.cite.at}</em>}</small></li>)}<li className="end"><span>Medicaid could begin</span><b>{longDay(r.pay)}</b><small>{usd(Math.round(r.paid))} of care paid first, {usd(Math.round(r.kept))} still held. {a.d.review!.by} checked it.</small></li></ol></section>

      <section className="wrap band"><div className="split"><h2>Every figure has a last day</h2><p>States change these numbers in January, April, July and October. We show where each one was read. A plan that starts after that gets no date. One that starts before it and runs past it says so beside its date.</p></div>
        <div className="shelf" role="img" aria-label={`Florida's figures across 2027. The first to end is ${kinds[shelf[0].kind].toLowerCase()}, on ${longDay(shelf[0].to)}.`}><div className="shelf-head">{Array.from({ length: 12 }, (_, i) => <span key={i}>{monthName(from + i).slice(0, 3)}</span>)}</div>{shelf.map((f) => <div key={f.kind} className="shelf-row"><span>{kinds[f.kind]}</span><i style={{ "--a": f.a + 1, "--b": f.b + 1 } as CSSProperties} className={f.b < 12 ? "soon" : ""}>{usd(f.value)}</i></div>)}</div>
        <p><Link prefetch={false} href="/figures">All figures, with their sources</Link></p></section>

      <section className="wrap band papers-band"><div className="fan"><Image src="/shots/comparison.png" alt="First page of a comparison for the family, with three routes in plain words" width={918} height={1188} sizes="(max-width: 48rem) 60vw, 380px" /><Image src="/shots/worksheet.png" alt="First page of the attorney's worksheet, with assets, reasons and sections of the manual" width={918} height={1188} sizes="(max-width: 48rem) 60vw, 380px" /></div>
        <div><h2>What leaves your office</h2><dl><div><dt>For the family</dt><dd>The routes in plain words, to go over at the table. It says &ldquo;draft&rdquo; until an attorney has checked it, and it never tells them what to do.</dd></div><div><dt>For your file</dt><dd>Every step with its arithmetic, rule, source and date, and a line for your signature.</dd></div><div><dt>For the next meeting</dt><dd>A list of papers to bring, made from the accounts, gifts and policies in the case.</dd></div></dl></div></section>

      <section className="proof-band band"><div className="wrap"><p className="score"><b>{score.right} of {score.all}</b> worked examples from the two states&apos; own manuals, matched to the dollar and the day.</p><div><p>A simple short cut (half the savings, gifts over the monthly cost) matched {score.simple}. The examples come from the same manuals as our rules, so they show that we read them right. They don&apos;t show what a caseworker will decide.</p><p><Link prefetch={false} href="/method">Every example, and what we leave out</Link></p></div></div></section>

      <section className="wrap band closing"><h2>Try it on a family that doesn&apos;t exist</h2><p className="lead">Three finished cases open without an account. Change anything, print everything.</p><Start /></section>
    </Site>
  );
}

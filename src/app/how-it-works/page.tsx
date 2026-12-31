import type { Metadata } from "next";
import Image from "next/image";
import { Site, Start } from "@/site/frame";
export const metadata: Metadata = { title: "How it works", description: "From the first meeting to a checked worksheet: one case, step by step." };
const sizes: Record<string, [number, number]> = { facts: [432, 640], compare: [780, 560], window: [780, 600], working: [780, 520], print: [780, 560] };
const steps: [string, string, string, string][] = [
  ["Enter what the family brought", "Ages, income, accounts, the home, gifts and the nursing home's price. As you add each asset you see whether it counts, and by which rule. Disagree? Set it yourself and give a reason, which is printed beside it.", "facts", "The facts of a case: each asset with what counts and why"],
  ["Read the three routes", "Spend down, annuity and trust, each with the day Medicaid could begin, what is paid before then and what is left. If a route has no date, it says why.", "compare", "Three routes side by side with dates and amounts, and a chart below"],
  ["Move the filing month", "Some gifts are about to leave the look-back. Move the month and see the penalty change, before anyone files.", "window", "A planner of months with the look-back marked in yellow"],
  ["Check the working", "Every sum is written out, with the section of the manual and a link. Points that need your judgment are marked \"Check\".", "working", "A table of steps with sums and sections of the manual"],
  ["Put your name to it and print", "Papers say \"draft\" until an attorney marks the case as checked. If a fact or a state figure changes later, the check comes off.", "print", "The attorney's check and four papers to download"],
];
export default function Page() {
  return <Site here="/how-it-works"><div className="wrap page"><h1>One case, from the first meeting to your signature</h1><p className="lead">The pictures show a made-up couple from the sample cases.</p>
    <ol className="walk">{steps.map(([h, t, img, alt], i) => <li key={img} className={img}><div><h2>{h}</h2><p>{t}</p></div><Image src={`/shots/${img}.png`} alt={alt} width={sizes[img][0]} height={sizes[img][1]} sizes={img === "facts" ? "(max-width: 60rem) 92vw, 432px" : "(max-width: 60rem) 92vw, 1200px"} priority={i === 0} /></li>)}</ol>
    <section className="band closing"><h2>Open the same case yourself</h2><Start /></section></div></Site>;
}

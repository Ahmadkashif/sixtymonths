import type { Metadata } from "next";
import Link from "next/link";
import { product } from "@config";
import { Site, Start } from "@/site/frame";
export const metadata: Metadata = { title: "Pricing", description: "Two plans, by the size of your office and the cases you have open." };
const room = (n: number) => (n < 1000 ? `${n} MB` : `${n / 1000} GB`);
export default function Page() {
  const t = product.trial, all = [{ ...t, price: "$0", per: `${product.trialDays} days, no card` }, ...product.plans.map((p) => ({ ...p, price: `$${p.monthly}`, per: "a month" }))];
  return <Site here="/pricing"><div className="wrap page"><h1>A monthly price, whatever the family&apos;s size</h1><p className="lead">You pay for the office, not for each plan you print. Close a case and it stops counting, but you keep everything in it.</p>
    <ul className="fees">{all.map((p) => <li key={p.name}><h2>{p.name}</h2><p className="fee"><b>{p.price}</b> {p.per}</p><p>{p.limits.members} {p.limits.members === 1 ? "person" : "people"}</p><p>{p.limits["open cases"]} open cases</p><p>{room(p.limits.storageMb)} for papers</p></li>)}</ul>
    <p>Both states, every route and every paper are in each plan, and in the trial.</p>
    <section className="band two"><div><h2>Common questions</h2><h3>What happens when the trial ends?</h3><p>You can still read, print and download everything. You need a plan to make changes.</p><h3>Can I cancel?</h3><p>Yes, any month. Your cases stay readable, and you can download them all at once.</p><h3>Do new state figures cost extra?</h3><p>No. When we read a new figure it is added for everyone, with its source. An owner can also type one in sooner.</p></div><div><h2>See it first</h2><p>Three made-up cases open without an account.</p><Start /><p><Link prefetch={false} href="/contact">Ask us something</Link></p></div></section></div></Site>;
}

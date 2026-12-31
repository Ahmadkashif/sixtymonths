import type { Metadata } from "next";
import { product } from "@config";
import { Site } from "@/site/frame";
export const metadata: Metadata = { title: "Terms", description: "The terms for using Sixty Months." };
export default function Page() {
  return <Site><div className="wrap page prose"><h1>Terms</h1>
    <h2>What Sixty Months is</h2><p>Sixty Months is software for attorneys. It works out dates and amounts for Medicaid planning from published state figures, and prints worksheets. It is not a law firm, an insurance agency or part of any government agency. Nothing it shows or prints is legal advice.</p>
    <h2>What you need to do</h2><p>Have an attorney licensed in the state check every case before anyone gives, buys, signs or files anything because of it. A date in Sixty Months is not a promise that Medicaid will be granted. You are responsible for the facts you enter. Only enter facts about people that you have a good reason to hold.</p>
    <h2>Your account</h2><p>Keep your password to yourself. Owners decide who joins a workspace and what happens to its cases.</p>
    <h2>Paying</h2><p>The free trial is {product.trialDays} days and needs no card. After that a plan is charged each month until you cancel. When a plan ends, your cases stay readable and you can download them.</p>
    <h2>Your cases</h2><p>They are yours. We use them only to run the service for you.</p>
    <h2>If something goes wrong</h2><p>We work to keep the rules and figures right and the service running, but we can&apos;t promise that either is free of mistakes. Tell us when you find one. To the extent the law allows, our responsibility is limited to what you paid in the last 12 months.</p>
    <h2>Changes</h2><p>If these terms change in a way that matters, we will tell workspace owners before the change starts.</p></div></Site>;
}

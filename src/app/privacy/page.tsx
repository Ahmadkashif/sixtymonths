import type { Metadata } from "next";
import Link from "next/link";
import { Site } from "@/site/frame";
export const metadata: Metadata = { title: "Privacy", description: "What Sixty Months keeps, why, and how to remove it." };
export default function Page() {
  return <Site><div className="wrap page prose"><h1>Privacy</h1><p>A case holds a family&apos;s money, age and need for care. This is what we keep and what we do with it.</p>
    <h2>What we keep</h2><ul><li>Your name, email address and a scrambled form of your password.</li><li>The cases you make: ages, income, assets, gifts, dates, notes, and papers you add.</li><li>Your workspace&apos;s time zone.</li><li>A history of who changed what, so your office can check it.</li><li>The network address behind a request, for a short time, to stop people guessing passwords.</li></ul>
    <h2>Keep names out if you like</h2><p>A case works with initials or a file number. We don&apos;t ask for a client&apos;s address, Social Security number, account numbers or diagnosis, and there is no box for them.</p>
    <h2>What we don&apos;t do</h2><ul><li>We don&apos;t sell or share your cases, or use them to train anything.</li><li>We don&apos;t send facts from a case to a state agency, an insurer or anyone else.</li><li>There are no public links to a case.</li><li>We don&apos;t use advertising or tracking cookies. One cookie keeps you signed in.</li></ul>
    <h2>Who else handles it</h2><p>If you pay, Stripe handles the card and we never see its number. An email provider delivers messages such as password resets.</p>
    <h2>Removing it</h2><p>Delete a case and its history goes with it. Once an attorney has checked a case, or somebody has closed it, only an owner can delete it. Owners can download or delete a whole workspace under Settings. You can delete your account under Account. The sample workspace is deleted after 24 hours. <Link prefetch={false} href="/contact">Write to us</Link> if you think you are named in a case and have a question. We will pass it to the office that holds it.</p></div></Site>;
}

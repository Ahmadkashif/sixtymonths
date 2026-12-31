import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/client/account-forms";
import { Gate } from "@/site/frame";
export const metadata: Metadata = { title: "Create account" };
export default function Page() {
  return <Gate title="Create your account"><p>Free for 14 days. No card needed.</p><SignUpForm /><p>Have an account? <Link href="/sign-in">Sign in</Link></p></Gate>;
}

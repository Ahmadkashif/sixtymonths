import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/client/account-forms";
import { Gate } from "@/site/frame";
export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };
export default async function Page({ searchParams }: PageProps<"/reset">) {
  const { token } = await searchParams;
  return (
    <Gate title="Choose a new password">
      {typeof token === "string" ? <ResetForm token={token} /> : <p>This link is not complete. <Link href="/forgot">Ask for a new one</Link>.</p>}
    </Gate>
  );
}

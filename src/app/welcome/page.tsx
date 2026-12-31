import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WorkspaceForm } from "@/client/account-forms";
import { pageUser } from "@/server/page";
import { Gate } from "@/site/frame";
export const metadata: Metadata = { title: "Set up your workspace" };
export default async function Page() {
  if (!(await pageUser())) redirect("/sign-in");
  return <Gate title="Set up your workspace"><p>Were you invited? Open the link in your invitation instead.</p><WorkspaceForm /></Gate>;
}

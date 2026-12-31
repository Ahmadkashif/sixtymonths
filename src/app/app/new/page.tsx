import type { Metadata } from "next";
import { NewCaseForm } from "@/client/case/new";
import { pageWorkspace } from "@/server/page";
export const metadata: Metadata = { title: "Add a case" };
export default async function Page() { await pageWorkspace(); return <div className="narrow"><h1>Add a case</h1><NewCaseForm /></div>; }

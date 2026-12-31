import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseScreen, type Tab } from "@/client/case";
import { getCase } from "@/product/cases";
import { ownFigures } from "@/product/own-figures";
import { pageWorkspace } from "@/server/page";
export const metadata: Metadata = { title: "Case" };
export default async function Page({ params, searchParams }: PageProps<"/app/cases/[id]">) {
  const ws = await pageWorkspace(), { id } = await params, { tab } = await searchParams, item = (() => { try { return getCase(ws.data, id); } catch { return null; } })();
  if (!item) notFound();
  return <CaseScreen item={item} firm={ownFigures(ws.data)} start={(["compare", "working", "figures", "print", "changes"].includes(String(tab)) ? tab : "compare") as Tab} />;
}

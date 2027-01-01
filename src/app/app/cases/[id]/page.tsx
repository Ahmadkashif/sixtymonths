import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseScreen, type Tab } from "@/client/case";
import { FINISHED, getCase } from "@/product/cases";
import { askOwner, canDelete } from "@/product/finished";
import { ownFigures } from "@/product/own-figures";
import { pageWorkspace } from "@/server/page";
import { today } from "@/server/zone";
export const metadata: Metadata = { title: "Case" };
export default async function Page({ params, searchParams }: PageProps<"/app/cases/[id]">) {
  const ws = await pageWorkspace(), { id } = await params, { tab } = await searchParams, item = (() => { try { return getCase(ws.data, id); } catch { return null; } })();
  if (!item) notFound();
  return <CaseScreen item={item} keep={canDelete(ws, item) ? "" : `${FINISHED} ${askOwner(ws)}`} firm={ownFigures(ws.data)} today={today(ws)} start={(["compare", "working", "figures", "print", "changes"].includes(String(tab)) ? tab : "compare") as Tab} />;
}

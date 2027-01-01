import type { Metadata } from "next";
import { longDay } from "@/engine";
import { timeOf } from "@/product/clock";
import { history } from "@/server/audit";
import { pageWorkspace } from "@/server/page";
import { dayOf } from "@/server/zone";

const words: Record<string, string> = { "case.added": "added", "case.changed": "changed", "case.undone": "undid a change to", "case.printed": "printed from", "case.closed": "closed", "case.reopened": "opened again", "case.deleted": "deleted", "file.added": "added", "file.deleted": "deleted", "figure.added": "added the figure", "figure.removed": "removed the figure", "workspace.zone": "changed the time zone to", "workspace.exported": "downloaded everything", "member.invited": "invited", "member.joined": "joined as", "member.role": "changed the role of", "member.left": "no longer includes", "invitation.cancelled": "cancelled the invitation to", "workspace.created": "set up", "workspace.renamed": "renamed the workspace to" };
export const metadata: Metadata = { title: "History" };

export default async function Page() {
  const ws = await pageWorkspace();
  return (
    <>
      <h1>History</h1>
      <p style={{ margin: ".5rem 0 1rem" }}>The last 200 changes by anyone in your workspace. The full record is in the download on the settings page.</p>
      <ul className="changes" style={{ maxWidth: "46rem" }}>{history(ws.id, { count: 200 }).map((h) => (
        <li key={h.id}><p style={{ overflowWrap: "anywhere" }}>{h.user_name} {words[h.action] ?? h.action.replace(".", " ")}{h.subject && ` ${h.subject}`}</p><small className="soft"><time dateTime={h.at}>{longDay(dayOf(ws, h.at))}, {timeOf(ws, h.at)}</time></small></li>
      ))}</ul>
    </>
  );
}

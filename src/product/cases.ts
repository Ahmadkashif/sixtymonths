/** Cases, always inside one workspace. */
import { db } from "../server/db.ts";
import { Oops } from "../server/errors.ts";
import type { Scoped } from "../server/scoped.ts";
import type { Workspace } from "../server/workspace.ts";
import { today } from "../server/zone.ts";
import { answer, mark } from "./answer.ts";
import { describe } from "./describe.ts";
import { type Doc, factsOf, readDoc, tidy } from "./doc.ts";
import { ownFigures } from "./own-figures.ts";

export type CaseRow = { id: string; name: string; closed: number; version: number; doc: string; finished_at: string | null; created_at: string; updated_at: string };
export type Case = Omit<CaseRow, "doc" | "closed"> & { doc: Doc; closed: boolean };
type Before = { id: string; number: number; doc: string; what: string; user_name: string; created_at: string };

export const open = (r: CaseRow): Case => ({ id: r.id, name: r.name, version: r.version, created_at: r.created_at, updated_at: r.updated_at, finished_at: r.finished_at, closed: !!r.closed, doc: readDoc(JSON.parse(r.doc)) });
const columns = (doc: Doc) => ({ name: doc.name, doc: JSON.stringify(doc) });
/** Why only an owner can delete a case. */
export const FINISHED = "This case was checked by an attorney or closed.";
const NAME = "That case", STALE = "Someone else changed this case while you had it open. Reload to see their change, then make yours again.";

export const addCase = (data: Scoped, doc: Doc) => open(data.insert<CaseRow>("client_case", columns(tidy(doc))));
export const getCase = (data: Scoped, id: string) => open(data.get<CaseRow>("client_case", id, NAME));
export const listCases = (data: Scoped) => data.list<CaseRow>("client_case", { desc: true, limit: 5000 }).map(open);

/** The attorney's check after a save. A new one is made only when the page asks for it. Without that, the check that stood stays as it was, or goes when the page took it away or a fact changed. */
function checkAfter(ws: Workspace, old: Doc, doc: Doc, asked: boolean): Doc["review"] {
  if (!doc.review) return null;
  // The day is the day in this workspace. What the attorney saw is noted too, so a figure that changes later shows.
  if (asked) return { ...doc.review, on: today(ws), seen: mark(answer(doc, ownFigures(ws.data))) };
  return JSON.stringify(factsOf(doc)) === JSON.stringify(factsOf(old)) ? old.review : null;
}
/** Saves a change if nobody else changed the case first, and keeps the version before it. `check` is true when the attorney marks the case as checked. */
export function saveCase(ws: Workspace, id: string, version: number, given: Doc, check = false): Case {
  return db().transaction(() => {
    const old = getCase(ws.data, id), tidied = tidy(given);
    if (old.version !== version) throw new Oops(409, STALE, "stale");
    const doc = { ...tidied, review: checkAfter(ws, old.doc, tidied, check) }, what = describe(old.doc, doc);
    if (!what.length) return old;
    ws.data.insert("case_before", { case_id: id, number: old.version, doc: JSON.stringify(old.doc), what: what.join(". "), user_name: ws.userName });
    // Undo goes back 200 changes. Older versions are cleared, except those an attorney had checked.
    db().prepare("update case_before set kept = 1 where workspace_id = ? and case_id = ? and number <= ? and json_extract(doc, '$.review') is not null").run(ws.id, id, old.version - 200);
    db().prepare("delete from case_before where workspace_id = ? and case_id = ? and number <= ? and kept = 0").run(ws.id, id, old.version - 200);
    const now = open(ws.data.update<CaseRow>("client_case", id, { ...columns(doc), version: old.version + 1 }, NAME));
    ws.record("case.changed", now.name, undefined, what.join(". "));
    return now;
  }).immediate();
}
export const changesTo = (ws: Workspace, id: string) =>
  db().prepare("select id, number, what, user_name, created_at from case_before where workspace_id = ? and case_id = ? order by number desc, created_at desc limit 200").all(ws.id, id) as Omit<Before, "doc">[];

/** Puts the case back to how it was before its last change. Undoing again goes one step further back. Once a case was finished, the version that Undo replaces stays in the list of changes. */
export function undo(ws: Workspace, id: string, version: number): Case {
  return db().transaction(() => {
    const now = getCase(ws.data, id);
    if (now.version !== version) throw new Oops(409, STALE, "stale");
    if (now.closed) throw new Oops(409, "This case is closed. Open it again first.");
    const last = db().prepare("select * from case_before where workspace_id = ? and case_id = ? and kept = 0 order by number desc limit 1").get(ws.id, id) as Before | undefined;
    if (!last) throw new Oops(400, "There is nothing to undo.");
    if (now.finished_at) {
      ws.data.update("case_before", last.id, { kept: 1 });
      ws.data.insert("case_before", { case_id: id, number: now.version, doc: JSON.stringify(now.doc), what: `Undone: ${last.what}`, user_name: ws.userName, kept: 1 });
    } else ws.data.remove("case_before", last.id);
    const back = open(ws.data.update<CaseRow>("client_case", id, { ...columns(readDoc(JSON.parse(last.doc))), version: now.version + 1 }, NAME));
    ws.record("case.undone", back.name, last.what);
    return back;
  }).immediate();
}

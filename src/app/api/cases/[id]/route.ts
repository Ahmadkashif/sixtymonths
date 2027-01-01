import { z } from "zod";
import { type CaseRow, FINISHED, getCase, saveCase } from "@/product/cases";
import { Doc } from "@/product/doc";
import { assertCanDelete } from "@/product/finished";
import { api } from "@/server/api";
import { assertRoom } from "@/server/plans";

export const GET = api(({ ws, params }) => ({ case: getCase(ws.data, params.id) }));
export const PUT = api(async ({ ws, params, body }) => {
  const { version, doc, check } = await body(z.object({ version: z.number().int(), doc: Doc, /** The attorney marks the case as checked with this save. */ check: z.boolean().optional() }));
  return { case: saveCase(ws, params.id, version, doc, check) };
});
export const PATCH = api(async ({ ws, params, body }) => {
  const { closed } = await body(z.object({ closed: z.boolean() })), c = getCase(ws.data, params.id);
  if (!closed && c.closed) assertRoom(ws.id, "open cases");
  ws.data.update<CaseRow>("client_case", c.id, { closed });
  ws.record(closed ? "case.closed" : "case.reopened", c.name);
});
export const DELETE = api(({ ws, params }) => {
  const c = getCase(ws.data, params.id);
  assertCanDelete(ws, c, FINISHED);
  ws.data.remove("client_case", c.id);
  ws.record("case.deleted", c.name);
});

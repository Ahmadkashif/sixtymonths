import { z } from "zod";
import { getCase } from "@/product/cases";
import { ownFigures } from "@/product/own-figures";
import { print, prints } from "@/product/print";
import { api, download } from "@/server/api";
import { limit } from "@/server/limit";

// Allowed after a trial ends: people can always get their finished papers out.
export const POST = api(async ({ ws, params, body }) => {
  const { what, today } = await body(z.object({ what: z.enum(prints), /** The day where the user is. */ today: z.iso.date().optional() }));
  limit(`print:${ws.userId}`, 60, 600);
  const c = getCase(ws.data, params.id), out = await print(what, c.doc, ownFigures(ws.data), today ?? new Date().toISOString().slice(0, 10), ws.name);
  ws.record("case.printed", c.name, undefined, out.name);
  return download(out.data as BodyInit, out.name, out.type);
}, { always: true });

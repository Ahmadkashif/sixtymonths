import { changesTo, getCase } from "@/product/cases";
import { api } from "@/server/api";
export const GET = api(({ ws, params }) => ({ changes: changesTo(ws, getCase(ws.data, params.id).id) }));

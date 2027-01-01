import { longDay } from "@/engine";
import { changesTo, getCase } from "@/product/cases";
import { timeOf } from "@/product/clock";
import { api } from "@/server/api";
import { dayOf } from "@/server/zone";
export const GET = api(({ ws, params }) => ({ changes: changesTo(ws, getCase(ws.data, params.id).id).map((c) => ({ ...c, when: `${longDay(dayOf(ws, c.created_at))}, ${timeOf(ws, c.created_at)}` })) }));

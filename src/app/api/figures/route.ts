import { kinds } from "@/engine";
import { listOwn, NewFigure, type OwnRow } from "@/product/own-figures";
import { api } from "@/server/api";
import { z } from "zod";

/** The day where the user is. No place on earth is more than a day from UTC. */
const Added = z.object({ today: z.iso.date().refine((d) => Math.abs(Date.parse(d) - Date.parse(new Date().toISOString().slice(0, 10))) <= 86400_000, "Check the date on your computer").optional() });

export const GET = api(({ ws }) => ({ figures: listOwn(ws.data) }));
/** Only an owner may change a figure, because it moves every case in the firm. */
export const POST = api(async ({ ws, body }) => {
  const { from, to, today, ...x } = await body(NewFigure.and(Added));
  const row = ws.data.insert<OwnRow>("own_figure", { ...x, from_day: from, to_day: to, user_name: ws.userName, added_on: today ?? null });
  ws.record("figure.added", `${x.state}, ${kinds[x.kind]}`, undefined, `${x.value} from ${from} to ${to}. ${x.source}`);
  return { figure: row };
}, { owner: true });

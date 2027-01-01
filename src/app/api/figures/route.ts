import { kinds } from "@/engine";
import { listOwn, NewFigure, type OwnRow } from "@/product/own-figures";
import { api } from "@/server/api";
import { today } from "@/server/zone";

export const GET = api(({ ws }) => ({ figures: listOwn(ws.data) }));
/** Only an owner may change a figure, because it moves every case in the firm. */
export const POST = api(async ({ ws, body }) => {
  const { from, to, ...x } = await body(NewFigure);
  const row = ws.data.insert<OwnRow>("own_figure", { ...x, from_day: from, to_day: to, user_name: ws.userName, added_on: today(ws) });
  ws.record("figure.added", `${x.state}, ${kinds[x.kind]}`, undefined, `${x.value} from ${from} to ${to}. ${x.source}`);
  return { figure: row };
}, { owner: true });

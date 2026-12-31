import { kinds } from "@/engine";
import type { OwnRow } from "@/product/own-figures";
import { api } from "@/server/api";
export const DELETE = api(({ ws, params }) => {
  const f = ws.data.get<OwnRow>("own_figure", params.id, "That figure");
  ws.data.remove("own_figure", f.id);
  ws.record("figure.removed", `${f.state}, ${kinds[f.kind]}`, `${f.value} from ${f.from_day} to ${f.to_day}. ${f.source}`);
}, { owner: true });

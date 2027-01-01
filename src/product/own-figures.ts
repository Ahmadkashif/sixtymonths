/** Figures a firm types in itself, for a year or a correction we don't have yet. They come before ours, and carry the firm's name for the source. */
import { z } from "zod";
import { type Figure, figures, isDay, type Kind, kinds, type State } from "../engine/index.ts";
import type { Scoped } from "../server/scoped.ts";
export type OwnRow = { id: string; state: State; kind: Kind; value: number; from_day: string; to_day: string; source: string; user_name: string; /** The day in the workspace when it was typed in. */ added_on: string | null; created_at: string };
const day = z.string().refine(isDay, "Use a full date");
export const NewFigure = z.object({ state: z.enum(["FL", "VA"]), kind: z.enum(Object.keys(kinds) as [Kind, ...Kind[]]), value: z.number().finite().positive("Use a number above 0").max(1e8), from: day, to: day, source: z.string().trim().min(3, "Say where you read it").max(300) })
  .refine((x) => x.from <= x.to, { path: ["to"], message: "The last day comes before the first" }).refine((x) => x.from >= "2027-01-01", { path: ["from"], message: "Start in 2027 or later" })
  .refine((x) => figures.some((y) => y.state === x.state && y.kind === x.kind), { path: ["kind"], message: "That state doesn't use this figure" })
  .refine((x) => Number(x.to.slice(0, 4)) - Number(x.from.slice(0, 4)) <= 1, { path: ["to"], message: "A figure lasts a year or so. Check the last day" });
export const listOwn = (data: Scoped) => data.list<OwnRow>("own_figure");
export const asFigure = (r: OwnRow): Figure => ({ state: r.state, kind: r.kind, value: r.value, from: r.from_day, to: r.to_day, source: null, where: r.source, firm: { source: r.source, by: r.user_name, on: r.added_on ?? r.created_at.slice(0, 10) } });
export const ownFigures = (data: Scoped) => listOwn(data).map(asFigure);

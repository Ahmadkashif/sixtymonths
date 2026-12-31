/** Everything in one case, and the checks on what a browser may send. */
import { z } from "zod";
import { elsewhere, isDay, places } from "../engine/index.ts";

const id = z.string().regex(/^[\w-]{1,40}$/);
const words = (max: number) => z.string().trim().max(max).default("");
const money = z.number().finite().min(0, "Use 0 or more").max(1e9, "That is over a billion").transform((n) => Math.round(n * 100) / 100);
const cash = money.default(0);
const day = z.string().refine(isDay, "Use a full date");
const on = z.boolean();
const month = z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/, "Choose a month");
const person = (name: string) => z.object({ name: words(80), sex: z.enum(["m", "f"]).default("f"), age: z.number().int().min(40, `${name} must be 40 or over`).max(119, "Check the age").default(80), income: cash }).default({ name: "", sex: "f", age: 80, income: 0 });

export const Asset = z.object({
  id, kind: z.enum(["home", "money", "retirement", "car", "life", "burialFund", "burialContract", "land", "other"]), name: z.string().trim().min(1, "Name each asset").max(80),
  value: cash, debt: cash, owner: z.enum(["a", "s", "both"]).default("a"), lives: z.enum(["none", "spouse", "dependent"]).default("none"), plan: z.enum(["keep", "listed", "sold"]).default("keep"),
  back: on.default(true), year: z.number().int().min(0).max(2100).default(0), special: on.default(false), pays: on.default(false), cash: on.default(true), face: cash, fixed: on.default(true), earns: on.default(false),
  treat: z.enum(["rule", "count", "leave"]).default("rule"), why: words(300),
});
export const Doc = z.object({
  name: z.string().trim().min(1, "Name the case. A file number or initials will do").max(80), ref: words(40), state: z.enum(["FL", "VA"]), place: words(60),
  start: month, married: on.default(false), a: person("The applicant"), s: person("The spouse"), admitted: z.union([z.literal(""), day]).default(""),
  cost: cash, premium: cash, rate: cash, held: money.nullable().default(null),
  assets: z.array(Asset).max(200).default([]),
  gifts: z.array(z.object({ id, name: z.string().trim().min(1, "Say what was given").max(80), date: day, value: cash, got: cash, exempt: words(200) })).max(200).default([]),
  shelter: cash, utilities: on.default(true), large: on.default(false),
  buys: z.array(z.object({ id, name: z.string().trim().min(1, "Say what is bought").max(80), amount: cash })).max(50).default([]),
  sign: z.number().int().min(0).max(36).default(1), term: z.number().int().min(1).max(360).default(60),
  fees: z.object({ spend: cash, annuity: cash, trust: cash }).default({ spend: 0, annuity: 0, trust: 0 }),
  notes: words(6000),
  /** The attorney who checked this version. Any later change to the facts takes it away. */
  review: z.object({ by: z.string().trim().min(1, "Name the attorney").max(80), on: day, note: words(500), /** What the routes gave when it was checked, so a new figure shows up. */ seen: words(400) }).nullable().default(null),
});
export type Doc = z.infer<typeof Doc>;
export const NewCase = z.object({ name: Doc.shape.name, state: Doc.shape.state, start: month, married: on.default(false) });

/** Takes out twins, clears what does not apply, and keeps a place that is on the state's list. */
export function tidy(d: Doc): Doc {
  const once = <T extends { id: string }>(l: T[]) => { const s = new Set<string>(); return l.filter((x) => !s.has(x.id) && s.add(x.id)); };
  return {
    ...d, assets: once(d.assets).map((a) => (d.married ? a : { ...a, owner: a.owner === "s" ? "a" : a.owner, lives: a.lives === "spouse" ? "none" : a.lives })), gifts: once(d.gifts), buys: once(d.buys),
    place: d.state === "VA" ? (places.some((p) => p.name === d.place) ? d.place : elsewhere) : "", held: d.state === "VA" && d.married ? d.held : null,
  };
}
export const readDoc = (given: unknown): Doc => tidy(Doc.parse(given));
export { factsOf, missing, nameA, nameS, ready } from "./facts.ts";

import type { SourceId, State } from "./figures.ts";
import type { Sex } from "./life.ts";

export type AssetKind = "home" | "money" | "retirement" | "car" | "life" | "burialFund" | "burialContract" | "land" | "other";
export type Asset = {
  id: string; kind: AssetKind; name: string; value: number;
  /** Mortgage or loan. For a retirement account, the penalty for taking it all out early. */
  debt: number;
  owner: "a" | "s" | "both";
  /** Home: who lives there. */
  lives: "none" | "spouse" | "dependent";
  /** Home of a single person: kept, up for sale, or sold with the money counted from the start. */
  plan: "keep" | "listed" | "sold";
  /** Florida: means to go back home. */
  back: boolean;
  /** Car: model year, and luxury, customized or collectible. */
  year: number; special: boolean;
  /** Retirement account: pays out regularly (Florida), whole sum can be taken out (Virginia). */
  pays: boolean; cash: boolean;
  /** Life insurance: face value. `value` is the cash value. */
  face: number;
  /** Burial contract can't be undone. Land brings in income (Florida). */
  fixed: boolean; earns: boolean;
  /** The attorney's own reading, with the reason. */
  treat: "rule" | "count" | "leave"; why: string;
};
export type Gift = { id: string; name: string; date: string; value: number; /** What came back for it, then or since. */ got: number; /** Why it is an exempt transfer, or empty. */ exempt: string };
export type Person = { name: string; sex: Sex; age: number; income: number };
export type Facts = {
  state: State; place: string; start: string; married: boolean; a: Person; s: Person;
  /** First day in a nursing home for 30 days or more, past or expected. */
  admitted: string;
  cost: number; premium: number; /** Daily Medicaid rate of the nursing home, 0 when not known. */ rate: number;
  /** Virginia: what the couple held on the first day of the month of admission, or null. */
  held: number | null;
  assets: Asset[]; gifts: Gift[];
  /** Rent or mortgage, taxes, insurance and condo fee of the spouse at home. */
  shelter: number; utilities: boolean; large: boolean;
  /** Things bought first that don't count: repairs, a burial contract, debts. */
  buys: { id: string; name: string; amount: number }[];
  /** Months after the start until papers are signed. */
  sign: number; /** Months the spouse's annuity runs. */ term: number;
  fees: { spend: number; annuity: number; trust: number };
};
export type Cite = { source: SourceId; at: string };
export type Line = { name: string; amount: string; working: string; cite?: Cite };
/** `plain` is the same warning in a family's words. Only warnings that change what a date or sum means have one. They show beside the date and on the family's sheet. */
export type Note = { level: "stop" | "check" | "note"; text: string; cite?: Cite; plain?: string };

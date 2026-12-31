/** The words for each choice, the same on the screen, in the history and on paper. */
import type { AssetKind } from "../engine/index.ts";
export const stateList = [["FL", "Florida"], ["VA", "Virginia"]] as const;
export const sexes = [["f", "Woman"], ["m", "Man"]] as const;
export const kindsOf: readonly (readonly [AssetKind, string])[] = [["money", "Bank, CD, stocks or funds"], ["home", "Home"], ["retirement", "Retirement account"], ["car", "Car or truck"], ["life", "Life insurance"], ["burialFund", "Money set aside for burial"], ["burialContract", "Prepaid burial contract"], ["land", "Other real estate"], ["other", "Something else"]];
export const ownersOf = [["a", "The applicant"], ["s", "The spouse"], ["both", "Both"]] as const;
export const livesList = [["none", "Nobody the rules protect"], ["spouse", "The spouse"], ["dependent", "A minor, disabled or dependent relative"]] as const;
export const homePlans = [["keep", "Keep it"], ["listed", "Put it up for sale"], ["sold", "Sold. Count the money"]] as const;
export const treats = [["rule", "By the state's rule"], ["count", "Count it"], ["leave", "Leave it out"]] as const;
export const say = <T extends string>(list: readonly (readonly [T, string])[], v: T) => list.find(([k]) => k === v)?.[1] ?? v;
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const list = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);

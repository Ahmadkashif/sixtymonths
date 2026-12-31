/** Gifts, the 60-month look-back and the penalty. */
import { dayAfterFirst, daysIn, monthOf } from "./dates.ts";
import type { State } from "./figures.ts";
import type { Gift } from "./types.ts";

export const LOOK_BACK = 60;
export type Penalty = { months: number; days: number; /** What is left after the whole months, for showing the working. */ rest: number };
/** Florida keeps the fraction and turns it into days of a 30-day month. Virginia divides the rest by a daily rate (monthly rate / 31) and rounds down to a day. */
export function penaltyFor(state: State, value: number, divisor: number): Penalty {
  const v = Math.round(value * 100), d = Math.round(divisor * 100), months = Math.floor(v / d), rest = (v - months * d) / 100;
  // Florida doesn't say how to treat part of a day, so we go up to the next whole day, the longer reading.
  const raw = state === "FL" ? (rest * 30) / divisor : (rest * 31) / divisor, near = Math.round(raw * 1e6) / 1e6;
  return { months, days: state === "FL" ? Math.ceil(near) : Math.floor(near), rest };
}
/** The first day Medicaid could pay when the penalty begins on the first of a month. */
export const payDay = (file: number, p: Penalty) => dayAfterFirst(file + p.months, p.days);
/** From the first of `from` to a day, in months, with a part month as a share of its days. */
export const monthsUntil = (from: number, day: string) => monthOf(day) - from + (Number(day.slice(8)) - 1) / daysIn(monthOf(day));

const lost = (g: Gift) => (g.exempt ? 0 : Math.max(0, g.value - g.got));
export type GiftView = { id: string; name: string; date: string; lost: number; /** First month a new application leaves it out. */ clear: number; ignored: string };
/** Virginia ignores gifts of $1,000 or less in all in one calendar year. */
export function viewGifts(state: State, gifts: Gift[]): GiftView[] {
  const year = new Map<string, number>();
  for (const g of gifts) year.set(g.date.slice(0, 4), (year.get(g.date.slice(0, 4)) ?? 0) + lost(g));
  return gifts.map((g) => ({
    id: g.id, name: g.name, date: g.date, lost: lost(g), clear: monthOf(g.date) + LOOK_BACK + 1,
    ignored: g.exempt ? `Exempt: ${g.exempt}` : lost(g) === 0 ? "Full value came back" : state === "VA" && year.get(g.date.slice(0, 4))! <= 1000 ? "Gifts of $1,000 or less in all in that calendar year are ignored (M1450.400)" : "",
  }));
}
/** Total of the gifts that an application filed in this month brings in. */
export const insideAt = (views: GiftView[], file: number) => views.reduce((n, g) => n + (g.ignored || file >= g.clear || monthOf(g.date) > file ? 0 : g.lost), 0);

/** The simple way: a short cut to compare with, not any other company's product, one line for each question. */
import { type Facts, figureAt, monthOf, placeOf } from "../engine/index.ts";
export const simple = {
  share: (whole: number, max: number) => Math.min(max, whole / 2),
  penalty: (given: number, divisor: number) => { const m = Math.round((given / divisor) * 10) / 10; return { months: Math.floor(m), days: Math.round((m % 1) * 30) }; },
  allowance: (needs: number, spouse: number) => Math.max(0, needs - spouse),
  pays: (income: number, personal: number, allowance: number) => Math.max(0, income - personal - allowance),
  /** Months from the start until the assets reach the limit and the penalty has run. Homes and cars are always left out, and every gift of the last 60 months counts. */
  wait(f: Facts) {
    const fig = (k: Parameters<typeof figureAt>[1]) => figureAt(f.state, k, f.start)!.value, start = monthOf(f.start);
    const total = f.assets.filter((a) => a.kind !== "home" && a.kind !== "car").reduce((n, a) => n + Math.max(0, a.value - a.debt), 0);
    const over = Math.max(0, total - (f.married ? (f.state === "FL" ? fig("shareMax") : simple.share(total, fig("shareMax"))) : 0) - 2000), gap = f.cost + f.premium - f.a.income;
    const given = f.gifts.filter((g) => monthOf(g.date) >= start - 60).reduce((n, g) => n + g.value, 0), divisor = fig(f.state === "VA" && placeOf(f.place).north ? "divisorNorth" : "divisor");
    return Math.max(0, monthOf(f.admitted || f.start) - start) + Math.ceil(over / gap) + given / divisor;
  },
};

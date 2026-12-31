/** What counts, asset by asset, with the rule that says so. */
import { monthOf } from "./dates.ts";
import type { Asset, Cite, Facts } from "./types.ts";

export type Counted = { id: string; name: string; counted: number; why: string; cite?: Cite; /** Virginia: month number from which a home that is left out now begins to count. */ from?: number };
export const net = (a: Asset) => Math.max(0, a.value - a.debt);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const fl = (at: string): Cite => ({ source: "fl1600", at }), v11 = (at: string): Cite => ({ source: "va11", at }), v14 = (at: string): Cite => ({ source: "va14", at });

/** `burial` is the burial fund limit for each person. Virginia uses $1,500 in the assessment at admission and $3,500 at eligibility. */
export function countAssets(f: Facts, burial = f.state === "FL" ? 2500 : 3500): Counted[] {
  const FL = f.state === "FL", cars = f.assets.filter((a) => a.kind === "car" && a.treat === "rule").sort((a, b) => net(b) - net(a));
  const who = (a: Asset) => (a.owner === "s" && f.married ? "s" : "a"), theirs = (k: Asset["kind"], p: string) => f.assets.filter((a) => a.kind === k && who(a) === p);
  const faceLimit = FL ? 2500 : 1500, face = (p: string) => theirs("life", p).reduce((n, a) => n + a.face, 0);
  const left: Record<string, number> = {};
  for (const p of ["a", "s"]) {
    // Virginia takes excluded insurance, and contracts that can't be undone, off the burial fund room.
    const used = FL ? 0 : (face(p) <= faceLimit ? face(p) : 0) + theirs("burialContract", p).filter((a) => a.fixed).reduce((n, a) => n + a.value, 0);
    left[p] = Math.max(0, burial - used);
  }
  const start = Number(f.start.slice(0, 4)), moved = monthOf(f.admitted || f.start);

  return f.assets.map((a): Counted => {
    const row = (counted: number, why: string, cite?: Cite, from?: number): Counted => ({ id: a.id, name: a.name, counted, why, cite, from });
    if (a.treat === "leave") return row(0, `Left out by the attorney: ${a.why || "no reason given"}`);
    if (a.treat === "count") return row(net(a), `Counted by the attorney: ${a.why || "no reason given"}`);
    switch (a.kind) {
      case "home": {
        const cite = FL ? fl("1640.0534, 1640.0543.01") : v14("M1460.530");
        if (f.married) return row(0, "The home of the spouse", cite);
        if (a.plan === "sold") return row(net(a), "Sold, so the money counts from the start", cite);
        if (a.lives === "dependent") return row(0, FL ? "A dependent relative lives there" : "A minor or disabled child, or a parent who lived there for a year, lives there", cite);
        if (FL) return a.back ? row(0, "Means to go back there. A limit on home equity still applies", cite) : row(net(a), "Doesn't mean to go back, and nobody who protects the home lives there", cite);
        if (a.plan === "listed") return row(0, "Left out while a reasonable effort to sell goes on, at no more than its assessed value", v11("M1130.140"));
        return row(0, "Left out for the six full months after the month of admission. Then it counts", cite, moved + 7);
      }
      case "car": {
        const cite = FL ? fl("1640.0591") : v11("M1130.200"), age = start - a.year;
        if (cars[0] === a) return row(0, "One car is left out, whatever it is worth. This is the one worth most", cite);
        if (FL && a.year && age > 7 && age < 25 && !a.special) return row(0, "More than seven years old, and not a luxury, customized or collectible car", cite);
        return row(net(a), "A second car counts", cite);
      }
      case "retirement":
        if (FL) return a.pays ? row(0, "Pays out regularly. The payments are income, and the account isn't an asset", fl("1640.0505.04")) : row(net(a), "Pays nothing out, so it counts, less any penalty for taking it early. Tax isn't taken off", fl("1640.0505.04"));
        return a.cash ? row(net(a), "The whole sum can be taken out, so it counts, less any penalty. Tax isn't taken off", v11("M1120.210")) : row(0, "Only regular payments can be taken, so it isn't an asset", v11("M1120.210"));
      case "life": {
        const total = face(who(a)), cite = FL ? fl("1640.0554") : v11("M1130.300");
        return total <= faceLimit ? row(0, `Face value for this person is ${usd(total)}, not over ${usd(faceLimit)}`, cite) : row(net(a), `Face value for this person is ${usd(total)}, over ${usd(faceLimit)}, so the cash value counts`, cite);
      }
      case "burialFund": {
        const p = who(a), out = Math.min(net(a), left[p]); left[p] -= out;
        return row(net(a) - out, `${usd(out)} of it is left out as a burial fund`, FL ? fl("1640.0514") : v11("M1130.410"));
      }
      case "burialContract": return a.fixed ? row(0, "A burial contract that can't be undone", FL ? fl("1640.0509") : v11("M1130.420")) : row(net(a), "A burial contract that can be cashed in", FL ? fl("1640.0509") : v11("M1130.420"));
      case "land": return FL && a.earns ? row(0, "Property that earns what its value should", fl("1640.0548")) : row(net(a), "Other real estate counts at its equity", FL ? fl("1640.0408") : v11("M1130.160"));
      case "money": return row(net(a), f.married && a.owner !== "a" ? "The assets of both spouses count" : a.owner === "both" ? "A joint account is taken to be the applicant's unless shown otherwise" : "Counts", FL ? fl(f.married ? "1640.0314.01" : "1640.0501") : v14("M1480.230"));
      default: return row(net(a), "Counts unless a rule leaves it out", FL ? fl("1640.0408") : v11("M1110"));
    }
  });
}

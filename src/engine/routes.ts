/** Works out each legal route for one family: when the figures would meet the state's limits, what is paid before that, and what is kept. */
import { countAssets, type Counted, net } from "./assets.ts";
import { longDay, monthName, monthOf, span, ym } from "./dates.ts";
import { core, type Figure, figureAt, firstMonth, type Kind, kinds, placeOf, stateNames } from "./figures.ts";
import { lifeLeft } from "./life.ts";
import { type GiftView, insideAt, LOOK_BACK, monthsUntil, payDay, type Penalty, penaltyFor, viewGifts } from "./penalty.ts";
import type { Cite, Facts, Line, Note } from "./types.ts";

export type RouteId = "spend" | "annuity" | "trust";
export type Budget = { income: number; personal: number; needs: number | null; allowance: number | null; premium: number; pays: number | null; spouse: number | null };
export type Route = {
  id: RouteId; name: string; ok: boolean; /** Why there is no date. */ why: string;
  /** Month of filing, and the first month the assets meet the limit (month numbers). */
  file: number; met: number;
  /** First day Medicaid could pay for care, on these figures. */
  pay: string; /** Months from the start to that day. */ wait: number;
  /** Paid from the family's own money before that day, on top of the applicant's income. */
  paid: number; /** The part of `paid` that their savings can't cover. */ short: number; /** The month in which the savings run out (month number), or -1. */ dry: number; /** The part of `paid` above what had to go anyway. */ beyond: number;
  penalty: { value: number; divisor: number } & Penalty; fees: number;
  annuity?: { price: number; term: number; monthly: number; life: number }; gift?: number; trust?: { amount: number; heldBack: number; early: Penalty };
  /** What the family holds on the day Medicaid could begin: savings, gifts, trust and annuity money still to come. */
  kept: number; after: Budget; /** Family money at the start of each month. */ series: number[];
  lines: Line[]; notes: Note[];
};
export type Result = {
  blocked: string[]; figures: Figure[]; start: number; care: number; counted: Counted[]; gifts: GiftView[];
  total: number; share: number; half: number | null; limit: number; excess: number; gap: number; divisor: number; income: { ok: boolean; trust: boolean };
  routes: Route[]; notes: Note[]; back: { value: number; pay: string; paid: number; short: number } | null;
};
export const HORIZON = 120;
export const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const usd = (n: number, always = false) => { const v = cents(n); return `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: always || v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`; };
const c14 = (at: string): Cite => ({ source: "va14", at }), c16 = (at: string): Cite => ({ source: "fl1600", at });

export function compare(f: Facts, firm: Figure[] = []): Result {
  const FL = f.state === "FL", start = monthOf(f.start), care = Math.max(0, monthOf(f.admitted || f.start) - start), place = placeOf(f.place);
  const used = new Map<Kind, Figure>(), fig = (k: Kind) => { const x = figureAt(f.state, k, f.start, firm); if (x) used.set(k, x); return x?.value ?? null; };
  const blocked = f.start < firstMonth ? [`Our figures begin in ${monthName(monthOf(firstMonth))}`] : core[f.state].filter((k) => !figureAt(f.state, k, f.start, firm)).map((k) => kinds[k]);
  const counted = countAssets(f), gifts = viewGifts(f.state, f.gifts), bought = f.buys.reduce((n, b) => n + b.amount, 0);
  const total = Math.max(0, counted.reduce((n, c) => n + c.counted, 0) - bought), gap = cents(f.cost + f.premium - f.a.income);
  const empty: Result = { blocked, figures: [], start, care, counted, gifts, total, share: 0, half: null, limit: 0, excess: 0, gap, divisor: 0, income: { ok: true, trust: false }, routes: [], notes: [], back: null };
  if (blocked.length) return empty;

  const incomeLimit = fig("incomeLimit")!, plain = fig("assetLimit")!, equity = fig("homeEquity")!, divisor = FL ? fig("divisor")! : fig(place.north ? "divisorNorth" : "divisor")!;
  const low = FL ? fig("lowIncome") : null, limit = FL && low !== null && f.a.income <= low ? fig("assetLimitLow")! : plain;
  const shareMax = f.married ? fig("shareMax")! : 0, shareMin = f.married && !FL ? fig("shareMin")! : 0, already = !!f.admitted && monthOf(f.admitted) <= start;
  const clamp = (whole: number) => cents(Math.min(shareMax, Math.max(shareMin, whole / 2)));
  // Virginia halves what the couple held at admission. When care is still ahead, that is what they will hold then.
  const assessed = f.held ?? Math.max(0, countAssets(f, FL ? 2500 : 1500).reduce((n, c) => n + c.counted, 0) - (already ? 0 : bought));
  const half = f.married && !FL ? cents(assessed / 2) : null, share = !f.married ? 0 : FL ? shareMax : clamp(assessed);
  const allowed = share + limit, excess = cents(Math.max(0, total - allowed));

  const notes: Note[] = [];
  const say = (level: Note["level"], text: string, cite?: Cite, plain?: string) => notes.push({ level, text, cite, plain });
  const home = f.assets.find((a) => a.kind === "home"), late = counted.find((c) => c.from !== undefined), lateAt = late ? late.from! - start : Infinity;
  const tooMuch = !!home && !f.married && home.plan !== "sold" && home.lives !== "dependent" && net(home) > equity;
  if (tooMuch) say("stop", `The equity in the home, ${usd(net(home))}, is over the limit of ${usd(equity)}. While it is, Medicaid doesn't pay for nursing home care, whatever the other assets are.`, FL ? c16("1640.0307.04") : c14("M1460.150"));

  // Income
  const over = f.a.income > incomeLimit, mnKind = `mn${place.group}` as Kind, mn = !FL && over ? fig(mnKind) : null, monthRate = f.rate * 31;
  let incomeOk = true;
  if (over && FL) say("check", `Income of ${usd(f.a.income)} is over ${usd(incomeLimit)}. The dates below take for granted that a qualified income trust is signed and paid into each month.`, { source: "fl1800", at: "1840.0110" }, `Every date here takes for granted that a special trust for income is signed, and that income is paid into it each month.`);
  if (over && !FL) {
    if (mn === null) { incomeOk = false; say("stop", `Income is over ${usd(incomeLimit)}, and the medically needy limit for this month isn't in our figures.`); }
    else {
      const owed = cents(f.a.income - 20 - mn), cite = c14("M1460.700, M1460.710");
      if (!f.rate) { incomeOk = false; say("stop", `Income of ${usd(f.a.income)} is over ${usd(incomeLimit)}, so Virginia uses a monthly spenddown: ${usd(f.a.income)} - $20 - ${usd(mn)} = ${usd(owed)}. Enter the nursing home's daily Medicaid rate to test it.`, cite); }
      else if (owed <= monthRate) say("note", `Income is over ${usd(incomeLimit)}, so Virginia uses a monthly spenddown. ${usd(f.a.income)} - $20 - ${usd(mn)} = ${usd(owed)}. That is not over the Medicaid rate of ${usd(f.rate)} x 31 = ${usd(monthRate)}, so the income test is met for the whole month.`, cite);
      else if (owed <= f.cost) say("check", `The monthly spenddown of ${usd(owed)} is over the Medicaid rate of ${usd(monthRate)}, but not over the private cost. The test is met only month by month, after each month has passed.`, cite, "Income is high enough that the state would test it again each month, after the month has passed. Medicaid may not cover every month.");
      else { incomeOk = false; say("stop", `The monthly spenddown of ${usd(owed)} is over both the Medicaid rate and the private cost. Other medical bills would have to meet it, month by month. We don't work that out.`, cite); }
    }
  }
  if (f.married && !FL && f.held === null && already && f.admitted.slice(0, 7) !== f.start.slice(0, 7)) say("check", `Virginia halves what the couple held on ${monthName(monthOf(f.admitted))} 1. You haven't entered that sum, so we used today's.`, c14("M1480.232"), "What the spouse at home may keep is worked out from today's savings. The state uses what the couple held when care began, so this sum can change.");
  if (gap <= 0) say("note", "The applicant's income covers the private cost, so savings don't fall.");
  if (f.married && FL) say("note", "If the spouse at home refuses to use assets for the applicant, Florida lets the applicant assign support rights to the state, which may then ask the spouse for support. We don't put a price on that.", c16("1640.0314.03, 1640.0314.04"));
  if (f.married) say("note", "A fair hearing can raise the spouse's share when it earns too little to bring the spouse up to the monthly maintenance needs.", { source: "usR", at: "1396r-5(e)(2)(C)" });

  // The spouse's allowance and what the applicant pays each month once Medicaid pays the rest
  const personal = fig("pna")!;
  const needsParts = () => {
    if (!f.married) return null;
    const base = fig("needs"), top = fig("needsMax"), std = fig("shelter"), util = f.utilities ? fig(!FL && f.large ? "utilityLarge" : "utility") : 0;
    if (base === null || top === null || std === null || util === null) return null;
    const extra = Math.max(0, cents(f.shelter + util - std));
    return { base, std, util, extra, needs: Math.min(top, cents(base + extra)), top };
  };
  const parts = needsParts();
  const budget = (more = 0): Budget => {
    const room = Math.max(0, f.a.income - personal), needs = parts?.needs ?? null, spouseIncome = f.s.income + more;
    const allowance = !f.married ? 0 : needs === null ? null : cents(Math.min(room, Math.max(0, needs - spouseIncome)));
    return { income: f.a.income, personal, needs, allowance, premium: f.premium, pays: allowance === null ? null : cents(Math.max(0, room - allowance - f.premium)), spouse: !f.married ? 0 : allowance === null ? null : cents(spouseIncome + allowance) };
  };
  const budgetLines = (b: Budget, more = 0): Line[] => {
    const cite: Cite = FL ? { source: "fl2600", at: "2640.0117, 2640.0119" } : c14(f.married ? "M1480.430" : "M1470.200"), out: Line[] = [];
    if (parts && f.married) out.push({ name: "Spouse's monthly needs", amount: usd(parts.needs), working: `${usd(parts.base)} + (${usd(f.shelter)} housing + ${usd(parts.util)} utilities - ${usd(parts.std)}, not below 0)${parts.needs === parts.top ? `, held at the most allowed` : ""}`, cite: FL ? { source: "fl2600", at: "2640.0119.03, .04" } : c14("M1480.410, M1480.430") },
      { name: "Spouse's allowance from the applicant", amount: usd(b.allowance!), working: `${usd(parts.needs)} - the spouse's own ${usd(f.s.income + more)}, not below 0 and not over what the applicant has left`, cite });
    if (b.pays !== null) out.push({ name: "Applicant pays the nursing home each month", amount: usd(b.pays), working: `${usd(b.income)} - ${usd(b.personal)} personal needs - ${usd(b.allowance!)} allowance - ${usd(b.premium)} premiums, not below 0`, cite });
    return out;
  };

  const cash = (t: number) => total - Math.max(0, gap) * Math.max(0, t - care);
  /** Florida: eligible on any day counts for the month. Virginia: tested on the first moment of the month. */
  const meets = (t: number, room: number) => t >= care && t < lateAt && (FL ? cash(t + 1) <= room + 0.005 || cash(t) <= room + 0.005 : cash(t) <= room + 0.005);
  const blank = (id: RouteId, name: string, why: string, fees: number): Route => ({ id, name, ok: false, why, file: 0, met: 0, pay: "", wait: 0, paid: 0, short: 0, dry: -1, beyond: 0, penalty: { value: 0, divisor, months: 0, days: 0, rest: 0 }, fees, kept: 0, after: budget(), series: [], lines: [], notes: [] });
  const homeWhy = late ? `The home of ${usd(net(home!))} counts from ${monthName(late.from!)}. While it is kept and not up for sale, no month meets the limit.` : "";
  const none = tooMuch ? "The home equity limit stops every route while the home is kept." : !incomeOk ? "The income test isn't met or can't be worked out yet. See the notes." : "";
  const penaltyLines = (inside: number, p: Penalty, file: number, pay: string): Line[] => {
    if (!inside) return [{ name: "Penalty for gifts", amount: "None", working: gifts.some((g) => !g.ignored) ? `Every gift is more than ${LOOK_BACK} months old by ${monthName(start + file)}` : "No gifts that count", cite: FL ? c16("1640.0608") : c14("M1450.630") }];
    const n = p.months, day = FL ? `${usd(p.rest)} / ${usd(divisor)} x 30, up to ${p.days} days` : `${usd(p.rest)} / (${usd(divisor)} / 31), down to ${p.days} days`;
    return [{ name: "Penalty for gifts", amount: span(p.months, p.days), working: `${usd(inside)} / ${usd(divisor)} = ${n} whole month${n === 1 ? "" : "s"}${p.rest ? `, then ${day}` : ""}`, cite: FL ? c16("1640.0618, 1640.0619") : c14("M1450.630") },
      { name: "Penalty runs", amount: `to ${longDay(pay)}`, working: `From ${longDay(`${ym(start + file)}-01`)}, when everything but the gifts is in order` }];
  };
  const finish = (r: Route, spouseMore = 0, moreUntil = 0) => {
    const ends = [...used.values()].filter((x) => x.to < r.pay);
    if (ends.length) r.notes.push({ level: "check", text: `Medicaid would begin after some of these figures end, the first on ${longDay(ends.map((x) => x.to).sort()[0])}. The state sets new ones each year. The later months use today's.`, plain: `Some of the state's figures behind this date end on ${longDay(ends.map((x) => x.to).sort()[0])}. The state will set new ones, so the date and the sums can move.` });
    if (late && r.file < lateAt) r.notes.push({ level: "check", text: `From ${monthName(late.from!)} the home counts, ${usd(net(home!))}, unless it is up for sale. The limit would then no longer be met.`, cite: c14("M1460.530"), plain: `From ${monthName(late.from!)} the home counts, unless it is up for sale. Medicaid would then stop.` });
    if (r.after.pays !== null && f.rate && r.after.pays > monthRate) r.notes.push({ level: "check", text: `What the applicant would pay each month is more than the Medicaid rate of ${usd(monthRate)}, so Medicaid would pay nothing toward the stay.`, plain: "What the applicant would pay each month is more than Medicaid's own price for this home, so Medicaid would pay nothing toward the stay." });
    if (r.short > 0) r.notes.push({ level: "check", text: `${usd(r.short)} of the ${usd(r.paid)} of care before that day isn't covered. Savings run out in ${monthName(start + r.dry)}. Somebody else would have to pay the rest.` });
    if (spouseMore) r.notes.push({ level: "note", text: `The annuity ends in ${monthName(start + moreUntil - 1)}. After that the spouse's own income falls by ${usd(spouseMore)} a month.` });
    return r;
  };
  const wait = (file: number, pay: string) => file + monthsUntil(start + file, pay);
  const at = (file: number, extra = 0) => { const inside = insideAt(gifts, start + file) + extra, p = penaltyFor(f.state, inside, divisor), pay = payDay(start + file, p); return { file, inside, p, pay, wait: wait(file, pay) }; };
  type At = ReturnType<typeof at>;
  /** The earliest day, as long as it comes before a home that is left out now begins to count. */
  const soonest = (list: At[]) => list.filter((x) => x.wait < lateAt).reduce<At | null>((b, x) => (!b || x.pay < b.pay ? x : b), null);
  const paidBy = (w: number) => cents(Math.max(0, gap) * Math.max(0, w - care));

  /** How much of the care up to a day the family's money can't pay, and the month it runs out. `have` is all the money there has been by a month. */
  const runOut = (have: (t: number) => number, until: number) => {
    let short = 0, dry = -1;
    for (let t = care; t < until - 1e-9; t++) { const miss = cents(paidBy(Math.min(until, t + 1)) - have(t)); if (miss < 0.5) continue; if (dry < 0) dry = t; short = Math.max(short, miss); }
    return { short, dry };
  };

  // 1. Spend down
  const spendDown = (views = gifts, whole = total, name = "Spend down") => {
    const fees = f.fees.spend; if (none) return blank("spend", name, none, fees);
    const c = (t: number) => whole - Math.max(0, gap) * Math.max(0, t - care), ok = (t: number) => t >= care && t < lateAt && (FL ? Math.min(c(t), c(t + 1)) : c(t)) <= allowed + 0.005;
    let met = care; while (met < 900 && !ok(met)) met++;
    if (met === 900) return blank("spend", name, late && lateAt < 900 ? homeWhy : "Savings never fall to the limit, because the applicant's income covers the care.", fees);
    const list: At[] = []; for (let t = met; t <= met + LOOK_BACK + 1 && ok(t); t++) { const inside = insideAt(views, start + t), p = penaltyFor(f.state, inside, divisor), pay = payDay(start + t, p); list.push({ file: t, inside, p, pay, wait: wait(t, pay) }); }
    const b = soonest(list); if (!b) return blank("spend", name, `${homeWhy} The penalty for gifts would still be running then.`, fees);
    const none0 = !b.inside && b.file === met, need = Math.max(0, whole - allowed);
    // With no penalty, Florida counts the whole month in which the last of the excess is spent.
    const paid = none0 && FL ? cents(Math.max(gap > 0 ? gap * Math.max(0, met - care) : 0, need)) : paidBy(b.wait), months = met - care;
    const out = runOut(() => whole - fees, b.wait), kept = cents(Math.max(0, whole - fees - paid)), after = budget();
    const r: Route = { id: "spend", name, ok: true, why: "", file: b.file, met, pay: b.pay, wait: b.wait, paid, ...out, beyond: cents(Math.max(0, paid - need)), penalty: { value: b.inside, divisor, ...b.p }, fees, kept, after, notes: [], series: [],
      lines: [
        { name: "Has to go", amount: usd(need), working: `${usd(whole)} counted - ${usd(allowed)} allowed` },
        need ? { name: "Assets meet the limit", amount: monthName(start + met), working: `${usd(need)} / ${usd(gap)} a month = ${(need / gap).toFixed(2)}, so ${FL ? `during month ${months + 1}` : `after ${months} months`} of private pay${care ? ` from ${monthName(start + care)}` : ""}`, cite: FL ? c16("1640.0405") : c14("M1480.230, M1460.500") } : { name: "Assets meet the limit", amount: monthName(start + met), working: care ? "Already, when care begins" : "Already", cite: FL ? c16("1640.0205") : c14("M1480.230") },
        ...(b.file > met ? [{ name: "Filing waits", amount: monthName(start + b.file), working: `Filed in ${monthName(start + met)}, ${usd(insideAt(views, start + met))} of gifts would be inside the look-back, and the penalty would end later` }] : []),
        ...penaltyLines(b.inside, b.p, b.file, b.pay),
        { name: "Paid before that day", amount: usd(paid), working: none0 && FL ? "The amount that had to go" : `${usd(gap)} a month for ${(b.wait - care).toFixed(2)} months` },
        ...budgetLines(after)] };
    for (let t = 0; t <= HORIZON; t++) r.series.push(cents(Math.max(0, whole - fees - Math.min(paid, paidBy(t))) + Math.max(0, t - Math.ceil(b.wait)) * (after.allowance ?? 0)));
    return finish(r);
  };

  // 2. Married: an annuity that pays the spouse. Single: a gift, and an annuity that pays for care while the gift's penalty runs.
  const ready = Math.max(care, f.sign + (FL ? 0 : 1));
  const annuity = () => {
    const name = f.married ? "Annuity for the spouse" : "Gift and annuity", fees = f.fees.annuity, no = (why: string) => blank("annuity", name, why, fees);
    if (none) return no(none);
    if (ready >= lateAt) return no(homeWhy);
    const room = f.married ? allowed : plain, person = f.married ? f.s : f.a, life = lifeLeft(f.state, person.sex, person.age), most = Math.floor(life * 12 + 1e-9);
    const spare = (t: number) => cents(cash(t) - room);
    if (spare(ready) <= 0) return no("The assets already meet the limit by the time papers could be signed, so there is nothing to put into an annuity.");
    if (!f.married && gap <= 0) return no("The applicant's income covers the care, so there is no gap for an annuity to fill.");
    const list: (At & { price: number; term: number; gift: number })[] = []; let why = "";
    for (let t = ready; t <= ready + LOOK_BACK + 1 && t < lateAt && spare(t) > 0; t++) {
      if (f.married) { list.push({ ...at(t), price: spare(t), term: f.term, gift: 0 }); continue; }
      const own = insideAt(gifts, start + t);
      for (let n = 1; n <= 360; n++) {
        const price = cents(n * gap), gift = cents(spare(t) - price);
        if (gift < 0) { why ||= "Nothing would be left to give. The annuity would have to cover the penalty for the earlier gifts, and takes it all."; break; }
        const x = at(t, gift);
        if (x.p.months + (x.p.days ? 1 : 0) > n) continue;
        if (n > most) { why ||= `The annuity would have to run ${n} months, longer than the life expectancy of ${life} years.`; break; }
        list.push({ ...x, inside: own + gift, price, term: n, gift }); break;
      }
    }
    if (f.married && f.term > most) return no(`${f.term} months is longer than the life expectancy of ${life} years, ${most} whole months, in the state's table. The purchase would be treated as a transfer.`);
    const b = soonest(list) as (typeof list)[number] | null;
    if (!b) return no(list.length ? `${homeWhy} The penalty for gifts would still be running then.` : why || "No month works for this route.");
    const monthly = cents(b.price / b.term), paid = paidBy(b.wait), after = budget(f.married ? monthly : 0), later = budget(), until = b.file + b.term;
    // The annuity pays the money back month by month, so care can cost more than is at hand. Fees come out of what is bought or given.
    const out = runOut((t) => (t < b.file ? total : total - b.price - b.gift + monthly * Math.min(b.term, t - b.file + 1)), b.wait);
    const kept = cents(Math.max(0, total - fees - (paid - out.short))), table: Cite = FL ? { source: "flA14", at: "Appendix A-14" } : c14("M1450, Appendix 2"), rule: Cite = FL ? c16("1640.0609.03") : c14("M1450.520");
    const r: Route = { id: "annuity", name, ok: true, why: "", file: b.file, met: b.file, pay: b.pay, wait: b.wait, paid, ...out, beyond: 0, penalty: { value: b.inside, divisor, ...b.p }, fees, kept, after, notes: [], series: [],
      annuity: { price: b.price, term: b.term, monthly, life }, ...(f.married ? {} : { gift: b.gift }),
      lines: [
        { name: "Above the limit when papers are signed", amount: usd(spare(b.file)), working: `${usd(total)} - ${usd(paidBy(b.file))} of care paid first - ${usd(room)} allowed` },
        ...(f.married ? [{ name: "Annuity bought for the spouse", amount: usd(b.price), working: `${b.term} equal payments of ${usd(monthly)}, before any return the insurer adds`, cite: rule }]
          : [{ name: "Annuity that pays the applicant", amount: usd(b.price), working: `${b.term} months x the monthly gap of ${usd(gap)}`, cite: rule }, { name: "Gift", amount: usd(b.gift), working: `What is left. With any less in the annuity, it would end before the penalty does`, cite: FL ? c16("1640.0618") : c14("M1450.630") }]),
        { name: "Life expectancy", amount: `${life} years`, working: `${person.sex === "f" ? "Woman" : "Man"} of ${person.age}, so ${most} whole months at most. The annuity runs ${b.term}`, cite: table },
        ...penaltyLines(b.inside, b.p, b.file, b.pay),
        { name: "Paid before that day", amount: usd(paid), working: `${usd(gap)} a month for ${(b.wait - care).toFixed(2)} months${f.married ? "" : ", most of it from the annuity"}` },
        ...budgetLines(after, f.married ? monthly : 0)] };
    r.notes.push({ level: "check", text: FL ? (f.married ? "The annuity must name Florida's Agency for Health Care Administration first, or second after a minor or disabled child, and must not run longer than the spouse's life expectancy." : "The annuity must be irrevocable, not assignable, pay equal amounts with no balloon, and name Florida's Agency for Health Care Administration first, or second after a spouse or a minor or disabled child.") : `The annuity must be irrevocable${f.married ? "" : ", not assignable, pay equal amounts"} and name the Commonwealth of Virginia as beneficiary, first, or second after a spouse or a minor or disabled child. A copy goes to DMAS.`, cite: rule });
    if (!f.married) {
      const during = cents(f.a.income + monthly);
      if (during > incomeLimit) {
        const rest = figureAt(f.state, mnKind, f.start, firm), owed = rest ? cents(during - 20 - rest.value) : 0;
        r.notes.push(FL ? { level: "check", text: `While the annuity pays, income is ${usd(during)}, over ${usd(incomeLimit)}. The figures take for granted a qualified income trust for those months.`, cite: { source: "fl1800", at: "1840.0110" }, plain: "While the annuity pays, income is over the state's limit. The date takes for granted that a special trust for income is signed and used in those months." }
          : { level: "check", text: `While the annuity pays, income is ${usd(during)}, over ${usd(incomeLimit)}, so the monthly spenddown is ${usd(owed)}. ${!f.rate ? "Enter the Medicaid rate to test it." : owed <= monthRate ? "That is not over the Medicaid rate." : owed <= f.cost ? "That is over the Medicaid rate and under the private cost, so the test is met only month by month, after each month has passed. Check how the agency would start the penalty." : "That is over the private cost as well, so the penalty may not start. Check before relying on this date."}`, cite: c14("M1460.710"), plain: f.rate && owed <= monthRate ? undefined : "While the annuity pays, income is over the state's limit. The penalty for the gift may start later than shown, or not at all, and then this date would not hold." });
      }
      r.notes.push({ level: "check", text: "A gift is made on purpose here. The state must be told of it, and the penalty runs only if the application is approved in every other way." });
    }
    const lostAfter = f.married ? 0 : Math.max(0, b.price - gap * (b.wait - b.file));
    for (let t = 0; t <= HORIZON; t++) {
      const go = Math.max(0, total - Math.min(paid - out.short, paidBy(t)) - fees), more = t - Math.ceil(b.wait);
      // A single person's payments left after the penalty go to the nursing home.
      const rest = f.married ? Math.max(0, Math.min(more, until - Math.ceil(b.wait))) * (after.allowance ?? 0) + Math.max(0, t - Math.max(until, Math.ceil(b.wait))) * (later.allowance ?? 0) : -(t >= until ? lostAfter : 0);
      r.series.push(cents(Math.max(0, go + rest)));
    }
    if (!f.married && lostAfter > 1) r.notes.push({ level: "note", text: `About ${usd(Math.round(lostAfter))} of annuity payments come after the penalty ends. They go to the nursing home.` });
    return finish(r, f.married ? monthly : 0, until);
  };

  // 3. An irrevocable trust, and nothing filed until the transfer is outside the look-back
  const trust = () => {
    const fees = f.fees.trust, name = "Irrevocable trust", no = (why: string) => blank("trust", name, why, fees);
    if (none) return no(none);
    const file = Math.max(care, f.sign + LOOK_BACK + 1); if (file >= lateAt) return no(homeWhy);
    const need = paidBy(file), months = file - Math.min(care, file), fixed = already || FL || !f.married;
    let amount = 0;
    if (fixed) amount = cents(total - need - allowed);
    else { let hold = share; for (let i = 0; i < 80; i++) { amount = Math.max(0, total - need - limit - hold); hold = clamp(total - amount); } amount = cents(total - need - limit - hold); }
    if (amount <= 0) return no(`Medicaid could not be asked for before ${monthName(start + file)}. Paying ${months} month${months === 1 ? "" : "s"} of care until then takes ${usd(need)}, and ${usd(excess)} is above the limit.`);
    const b = at(file); if (b.wait >= lateAt) return no(homeWhy);
    const early = penaltyFor(f.state, amount, divisor), after = budget(), paid = paidBy(b.wait), out = runOut(() => total - amount, b.wait);
    const r: Route = { id: "trust", name, ok: true, why: "", file, met: file, pay: b.pay, wait: b.wait, paid, ...out, beyond: 0, penalty: { value: b.inside, divisor, ...b.p }, fees, kept: cents(Math.max(0, total - fees - (paid - out.short))), after, notes: [], series: [], trust: { amount, heldBack: need, early },
      lines: [
        { name: "Transfer leaves the look-back", amount: monthName(start + file), working: `Signed in ${monthName(start + f.sign)}. ${LOOK_BACK} months, and the month it happened in is counted as inside`, cite: FL ? c16("1640.0608") : c14("M1450.550 C") },
        { name: "Kept out to pay for care", amount: usd(need), working: need ? `${months} month${months === 1 ? "" : "s"} x ${usd(gap)}` : "Care begins later than that" },
        { name: "Into the trust", amount: usd(amount), working: `${usd(total)} - ${usd(need)} - ${usd(total - need - amount)} allowed` },
        { name: "If an application had to be filed early", amount: span(early.months, early.days), working: `${usd(amount)} / ${usd(divisor)}. Penalty from the day everything else is in order, for any filing before ${monthName(start + file)}`, cite: FL ? c16("1640.0618") : c14("M1450.630") },
        ...penaltyLines(b.inside, b.p, file, b.pay), ...budgetLines(after)] };
    r.notes.push({ level: "check", text: "This holds only if nothing in the trust can ever be paid to or for the applicant or the spouse. What can be paid still counts.", cite: { source: "usP", at: "1396p(d)(3)(B)" } });
    if (care) r.notes.push({ level: "check", text: `Care is taken to begin in ${monthName(start + care)}. If it begins sooner, the money kept out runs short before ${monthName(start + file)}.`, plain: `This takes for granted that care begins in ${monthName(start + care)}. If it begins sooner, the money kept out for care runs short.` });
    for (let t = 0; t <= HORIZON; t++) r.series.push(cents(Math.max(0, total - Math.min(paid - out.short, paidBy(t)) - fees) + Math.max(0, t - Math.ceil(b.wait)) * (after.allowance ?? 0)));
    return finish(r);
  };

  const routes = [spendDown(), annuity(), trust()];
  // What changes if every gift that counts came back
  const open = gifts.filter((g) => !g.ignored).reduce((n, g) => n + g.lost, 0);
  const again = open && routes[0].ok && routes[0].penalty.value ? spendDown([], total + open) : null;
  return { blocked, figures: [...used.values()], start, care, counted, gifts, total, share, half, limit, excess, gap, divisor, income: { ok: incomeOk, trust: over && FL }, routes, notes, back: again?.ok ? { value: open, pay: again.pay, paid: again.paid, short: again.short } : null };
}
/** What filing the spend-down application in a given month would do, for the filing slider. */
export function filingAt(f: Facts, month: number, firm: Figure[] = []) {
  const place = placeOf(f.place), x = figureAt(f.state, f.state === "VA" && place.north ? "divisorNorth" : "divisor", f.start, firm); if (!x) return null;
  const views = viewGifts(f.state, f.gifts), inside = insideAt(views, month), p = penaltyFor(f.state, inside, x.value);
  return { month, from: month - LOOK_BACK, inside, ...p, pay: payDay(month, p), gifts: views.map((g) => ({ ...g, in: !g.ignored && month < g.clear && monthOf(g.date) <= month })) };
}
export const stateOf = (f: Pick<Facts, "state">) => stateNames[f.state];

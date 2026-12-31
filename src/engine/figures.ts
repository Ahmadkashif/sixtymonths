/** Every dollar figure the program uses, with where it was read and the last day it may be used. All were opened on December 31, 2026. */
export type State = "FL" | "VA";
export type Source = { name: string; url: string; dated: string };
const FL = "https://ffic.myflfamilies.com/manual", VA = "https://www.dmas.virginia.gov/media";
export const sources = {
  flA9: { name: "Florida ESS Program Policy Manual, Appendix A-9, Financial Eligibility Standards: January 2027", url: `${FL}/essfiles/30451.pdf`, dated: "January 2027" },
  flA1: { name: "Florida ESS Program Policy Manual, Appendix A-1, Food Assistance Deductions", url: `${FL}/essfiles/31176.pdf`, dated: "October 2026" },
  flA8: { name: "Florida ESS Program Policy Manual, Appendix A-8, Transfer Penalty Determination Process", url: `${FL}/essfiles/31186.pdf`, dated: "read December 2026" },
  flA14: { name: "Florida ESS Program Policy Manual, Appendix A-14, Life Expectancy Table", url: `${FL}/essfiles/31206.pdf`, dated: "2024 Trustees Report" },
  fl1600: { name: "Florida ESS Program Policy Manual, Chapter 1600, Assets", url: `${FL}/1630.pdf`, dated: "August 2025" },
  fl1800: { name: "Florida ESS Program Policy Manual, Chapter 1800, Income", url: `${FL}/1830.pdf`, dated: "December 2026" },
  fl2600: { name: "Florida ESS Program Policy Manual, Chapter 2600, Budget Computations", url: `${FL}/2600.pdf`, dated: "February 2024" },
  va14: { name: "Virginia Medical Assistance Eligibility Manual, Chapter M14, Long-Term Care", url: `${VA}/hvka3cem/chapter-m14-long-term-care.pdf`, dated: "October 2026" },
  va11: { name: "Virginia Medical Assistance Eligibility Manual, Chapter M11, Resources", url: `${VA}/emabax4s/chapter-m11-aged-blind-disabled-abd-resources-10-1-26.pdf`, dated: "October 2026" },
  va00: { name: "Virginia Medical Assistance Eligibility Manual, Income Charts and Locality Groups", url: `${VA}/5lhlc0uy/chapter-m00-appendix-income-charts-2026-07-01.pdf`, dated: "July 2026" },
  va41: { name: "Virginia Transmittal DMAS-41, 2027 figures. The state's copy is marked draft", url: `${VA}/oyxder2g/tndmas-41-draft.pdf`, dated: "effective January 1, 2027, marked draft" },
  usP: { name: "42 U.S.C. 1396p(c), transfers of assets", url: "https://www.govinfo.gov/content/pkg/USCODE-2024-title42/html/USCODE-2024-title42-chap7-subchapXIX-sec1396p.htm", dated: "2024 edition" },
  usR: { name: "42 U.S.C. 1396r-5, couples with a spouse at home", url: "https://www.govinfo.gov/content/pkg/USCODE-2024-title42/html/USCODE-2024-title42-chap7-subchapXIX-sec1396r-5.htm", dated: "2024 edition" },
} satisfies Record<string, Source>;
export type SourceId = keyof typeof sources;

export const kinds = {
  incomeLimit: "Income limit, one person, each month", assetLimit: "Asset limit, one person", lowIncome: "Income at or under which the higher asset limit applies", assetLimitLow: "Asset limit at that low income",
  shareMax: "Most the spouse at home may keep", shareMin: "Least the spouse at home may keep", homeEquity: "Home equity limit", pna: "Personal needs allowance",
  needs: "Monthly maintenance needs of the spouse at home", needsMax: "Highest maintenance allowance", shelter: "Excess shelter standard", utility: "Standard utility amount", utilityLarge: "Standard utility amount, 4 or more people",
  divisor: "Average monthly cost of a nursing home (penalty divisor)", divisorNorth: "Penalty divisor, Northern Virginia",
  mn1: "Medically needy income limit, Group I", mn2: "Medically needy income limit, Group II", mn3: "Medically needy income limit, Group III",
} as const;
export type Kind = keyof typeof kinds;
export type Figure = { state: State; kind: Kind; value: number; from: string; to: string; source: SourceId | null; where: string; /** True when the source gives no end and we set one. */ ours?: boolean; draft?: boolean; /** For a figure that a firm entered. */ firm?: { source: string; by: string; on: string } };
const f = (state: State, kind: Kind, value: number, from: string, to: string, source: SourceId, where: string, more: Partial<Figure> = {}): Figure => ({ state, kind, value, from, to, source, where, ...more });
const Y = ["2027-01-01", "2027-12-31"] as const, J = ["2026-07-01", "2027-06-30"] as const, O = ["2026-10-01", "2027-09-30"] as const;
export const figures: Figure[] = [
  f("FL", "incomeLimit", 3087, ...Y, "flA9", "ICP, individual (300% FBR)"),
  f("FL", "assetLimit", 2000, ...Y, "flA9", "ICP, individual, asset limit"),
  f("FL", "lowIncome", 1213, "2027-01-01", "2027-03-31", "flA9", "ICP-MEDS, individual (88% FPL). Changes April 1"),
  f("FL", "assetLimitLow", 5000, ...Y, "flA9", "ICP-MEDS, individual, asset limit"),
  f("FL", "shareMax", 168720, ...Y, "flA9", "CSRA"),
  f("FL", "homeEquity", 780000, ...Y, "flA9", "Home Equity Interest Limit"),
  f("FL", "pna", 160, ...Y, "flA9", "Personal Needs Allowance, NH-ICP", { ours: true }),
  f("FL", "needs", 2705, ...J, "flA9", "MMMNA. Changes July 1"),
  f("FL", "needsMax", 4218, ...Y, "flA9", "CSMIA"),
  f("FL", "shelter", 812, ...J, "flA9", "Excess Shelter Standard. Changes July 1"),
  f("FL", "utility", 445, ...O, "flA1", "Standard Utility Allowance"),
  f("FL", "divisor", 10775, ...Y, "flA9", "Transfer of Asset Divisor (01/01/2027)", { ours: true }),
  f("VA", "incomeLimit", 3087, ...Y, "va41", "300% SSI Limit", { draft: true }),
  f("VA", "assetLimit", 2000, ...Y, "va14", "M1480.230, resource limit", { ours: true }),
  f("VA", "shareMax", 168720, ...Y, "va41", "Max Spousal Resource Standard", { draft: true }),
  f("VA", "shareMin", 33744, ...Y, "va41", "Spousal Resource Standard", { draft: true }),
  f("VA", "homeEquity", 780000, ...Y, "va41", "Excess Home Equity", { draft: true }),
  f("VA", "pna", 40, ...Y, "va41", "Personal Needs Allowance (Nursing Facility), no change", { draft: true, ours: true }),
  f("VA", "needs", 2705, ...J, "va14", "M1480.410, monthly maintenance needs standard"),
  f("VA", "needsMax", 4218, ...Y, "va41", "Max Monthly Maintenance Needs Allowance", { draft: true }),
  f("VA", "shelter", 811.5, ...J, "va14", "M1480.410, excess shelter standard"),
  f("VA", "utility", 388, ...O, "va14", "M1480.410, utility standard, 1 to 3 people. The draft DMAS-41 still lists last year's $375"),
  f("VA", "utilityLarge", 493, ...O, "va14", "M1480.410, utility standard, 4 or more people. The draft DMAS-41 still lists last year's $476"),
  f("VA", "divisor", 7324, "2025-01-01", "2027-12-31", "va14", "M1450.630 D, all other localities, 1-1-25 to present", { ours: true }),
  f("VA", "divisorNorth", 9703, "2025-01-01", "2027-12-31", "va14", "M1450.630 D, Northern Virginia, 1-1-25 to present", { ours: true }),
  f("VA", "mn1", 421.94, ...J, "va00", "ABD Medically Needy, Group I, 1 person"),
  f("VA", "mn2", 485.58, ...J, "va00", "ABD Medically Needy, Group II, 1 person"),
  f("VA", "mn3", 631.26, ...J, "va00", "ABD Medically Needy, Group III, 1 person"),
];
/** The figure in force on the first of a month, or null. A firm's own figure comes before ours. */
export const figureAt = (state: State, kind: Kind, month: string, firm: Figure[] = []): Figure | null => {
  const day = `${month.slice(0, 7)}-01`, fits = (x: Figure) => x.state === state && x.kind === kind && x.from <= day && day <= x.to;
  return firm.filter(fits).at(-1) ?? figures.find(fits) ?? null;
};
/** Without these, nothing is worked out. */
export const core: Record<State, Kind[]> = {
  FL: ["incomeLimit", "assetLimit", "shareMax", "homeEquity", "divisor", "pna"],
  VA: ["incomeLimit", "assetLimit", "shareMax", "shareMin", "homeEquity", "divisor", "divisorNorth", "pna"],
};
export const stateNames: Record<State, string> = { FL: "Florida", VA: "Virginia" };
/** The first month every figure covers. */
export const firstMonth = "2027-01";

/** Virginia's places that differ from the rest: medically needy group and whether the Northern Virginia divisor applies. */
const g2 = "Albemarle County,Augusta County,Chesapeake,Chesterfield County,Covington,Harrisonburg,Henrico County,Hopewell,Lexington,Loudoun County*,Lynchburg,Martinsville,Newport News,Norfolk,Petersburg,Poquoson,Portsmouth,Radford,Richmond (city),Roanoke (city),Roanoke County,Rockingham County,Salem,Staunton,Virginia Beach,Warren County,Williamsburg,Winchester";
const g3 = "Alexandria*,Arlington*,Charlottesville,Colonial Heights,Fairfax (city)*,Fairfax County*,Falls Church*,Fredericksburg,Hampton,Manassas*,Manassas Park*,Montgomery County,Prince William County*,Waynesboro";
export type Place = { name: string; group: 1 | 2 | 3; north: boolean };
const read = (s: string, group: 2 | 3): Place[] => s.split(",").map((n) => ({ name: n.replace("*", ""), group, north: n.endsWith("*") }));
export const elsewhere = "Any other Virginia city or county";
export const places: Place[] = [...[...read(g2, 2), ...read(g3, 3)].sort((a, b) => a.name.localeCompare(b.name)), { name: elsewhere, group: 1, north: false }];
export const placeOf = (name: string) => places.find((p) => p.name === name) ?? places.at(-1)!;

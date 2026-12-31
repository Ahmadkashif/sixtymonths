/** Months are counted as whole numbers (year x 12 + month), days as ISO dates. No clocks, no time zones. */
export const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2027-02" or "2027-02-14" to a month number. */
export const monthOf = (s: string) => Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
export const ym = (m: number) => `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`;
export const monthName = (m: number) => `${NAMES[m % 12]} ${Math.floor(m / 12)}`;
export const shortMonth = (m: number) => `${NAMES[m % 12].slice(0, 3)} ${Math.floor(m / 12)}`;
export const daysIn = (m: number) => new Date(Date.UTC(Math.floor(m / 12), (m % 12) + 1, 0)).getUTCDate();
/** The day that falls so many days after the first of a month. */
export function dayAfterFirst(m: number, days: number) {
  while (days >= daysIn(m)) { days -= daysIn(m); m++; }
  return `${ym(m)}-${String(days + 1).padStart(2, "0")}`;
}
export const longDay = (s: string) => `${NAMES[Number(s.slice(5, 7)) - 1]} ${Number(s.slice(8, 10))}, ${s.slice(0, 4)}`;
export const lastDay = (m: number) => `${ym(m)}-${daysIn(m)}`;
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number(s.slice(0, 4)) >= 1900 && Number(s.slice(5, 7)) >= 1 && Number(s.slice(5, 7)) <= 12 && Number(s.slice(8)) >= 1 && Number(s.slice(8)) <= daysIn(monthOf(s));
/** "3 months and 2 days" */
export const span = (months: number, days: number) => [months && `${months} month${months === 1 ? "" : "s"}`, days && `${days} day${days === 1 ? "" : "s"}`].filter(Boolean).join(" and ") || "none";
/** "Sep 1, 2028" */
export const shortDay = (d: string) => longDay(d).replace(/^([A-Z][a-z]{2})[a-z]*/, "$1");

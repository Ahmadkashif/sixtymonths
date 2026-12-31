export const prints = ["family", "worksheet", "papers", "months"] as const;
export type Print = (typeof prints)[number];
export const printNames: Record<Print, [string, string]> = {
  family: ["Comparison for the family", "The routes side by side in plain words, to go over together. PDF."],
  worksheet: ["Attorney's worksheet", "Every step with its arithmetic, rule, source and date. PDF."],
  papers: ["Papers to bring", "A checklist made from what is in this case. PDF."],
  months: ["Month by month", "What the family holds each month on each route, for ten years. Spreadsheet, CSV."],
};

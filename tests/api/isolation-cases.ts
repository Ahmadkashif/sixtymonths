import { readDoc } from "@/product/doc";
import { pdf, type Person, upload } from "./helpers";

export const family = { name: "SECRET-A", state: "VA", start: "2027-02", married: true };
const item = async (p: Person) => `/api/cases/${(await p.ok("POST", "/api/cases", family)).case.id}`;
const doc = readDoc({ name: "Stolen", state: "FL", start: "2027-02" });

/** One line for each API address that contains an id. `make` creates A's record and returns its address. */
export const cases: Record<string, { make: (p: Person) => Promise<string>; change?: unknown }> = {
  "/api/files/[id]": { make: async (p) => `/api/files/${(await p.ok("POST", "/api/files", upload("secret.pdf", pdf))).file.id}` },
  "/api/cases/[id]": { make: item, change: { version: 1, doc, closed: true } },
  "/api/cases/[id]/changes": { make: async (p) => `${await item(p)}/changes` },
  "/api/cases/[id]/print": { make: async (p) => `${await item(p)}/print`, change: { what: "papers" } },
  "/api/cases/[id]/undo": { make: async (p) => `${await item(p)}/undo`, change: { version: 1 } },
  "/api/figures/[id]": { make: async (p) => `/api/figures/${(await p.ok("POST", "/api/figures", { state: "FL", kind: "divisor", value: 11111, from: "2028-01-01", to: "2028-12-31", source: "SECRET-A" })).figure.id}` },
};

/** Routes that do not need a workspace. Everything else must answer 401 to a stranger. */
export const open = ["/api/auth/[...all]", "/api/health", "/api/sample", "/api/contact", "/api/billing/webhook"];

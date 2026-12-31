/** Everything a product changes first. Safe to import anywhere: no secrets here. */
export type Limits = { members: number; storageMb: number } & Record<string, number>;
export type Plan = {
  id: string;
  name: string;
  /** Shown to buyers. The amount charged is set in Stripe under the price id. */
  monthly: number;
  currency: string;
  /** Name of the environment variable that holds the Stripe price id. */
  stripePriceEnv?: string;
  limits: Limits;
};

export const product = {
  name: "Sixty Months",
  /** Short, lower case. Used for cookies and file names. */
  slug: "sixtymonths",
  port: 5202,
  trialDays: 14,
  /** What a new workspace gets during its trial, and what a sample workspace gets. */
  trial: { id: "trial", name: "Free trial", monthly: 0, currency: "USD", limits: { members: 3, storageMb: 200, "open cases": 10 } } as Plan,
  plans: [
    { id: "solo", name: "One attorney", monthly: 119, currency: "USD", stripePriceEnv: "STRIPE_PRICE_SOLO", limits: { members: 3, storageMb: 2000, "open cases": 60 } },
    { id: "firm", name: "Firm", monthly: 349, currency: "USD", stripePriceEnv: "STRIPE_PRICE_FIRM", limits: { members: 15, storageMb: 20000, "open cases": 600 } },
  ] as Plan[],
  uploads: {
    maxMb: 20,
    /** Checked against the bytes of the file, not its name. */
    types: ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain"],
  },
};

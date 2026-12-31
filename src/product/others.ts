/** Options the law gives that the three routes don't work out. Named, with the rule, so nobody forgets to ask. */
import type { Cite, State } from "../engine/index.ts";
export type Other = { name: string; text: string; cite: Cite; when?: "married" | "gifts" | "home" };
export const others: Record<State, Other[]> = {
  FL: [
    { name: "Passing on the home without a penalty", when: "home", text: "To the spouse, a child under 21, a blind or disabled child, a brother or sister who part owns it and lived there for a year before, or an adult child who lived there for two years and gave care that delayed the move.", cite: { source: "fl1600", at: "1640.0609.04" } },
    { name: "Paying a relative for care", text: "The services must be worth what is paid. A copy of the agreement, or a statement of the type, frequency and length of the care, goes in the record.", cite: { source: "fl1600", at: "1640.0614.04" } },
    { name: "Getting a gift back", when: "gifts", text: "When all of it comes back, the penalty goes away and the money counts again. When part comes back, the penalty is worked out again.", cite: { source: "fl1600", at: "1640.0620" } },
    { name: "Undue hardship", when: "gifts", text: "The penalty isn't applied when it would put life or health at risk, or leave the person without food, clothing or shelter. A doctor has to document the danger.", cite: { source: "fl1600", at: "1640.0617" } },
    { name: "A larger share for the spouse", when: "married", text: "A fair hearing can raise the share when it earns too little to bring the spouse up to the monthly maintenance needs.", cite: { source: "usR", at: "1396r-5(e)(2)(C)" } },
    { name: "Assigning support rights", when: "married", text: "When the spouse at home refuses to use assets for the applicant, the applicant can assign the right to support to the state, which may then ask the spouse for it.", cite: { source: "fl1600", at: "1640.0314.03" } },
  ],
  VA: [
    { name: "Passing on the home without a penalty", when: "home", text: "To the spouse, a child under 21, a blind or disabled child, a brother or sister who part owns it and lived there for a year before, or an adult child who lived there for two years and gave care, with a doctor's statement.", cite: { source: "va14", at: "M1450.400 C" } },
    { name: "Paying a relative for care", text: "The contract must name the services, hours and a fair hourly rate, and a doctor must say the care kept the person out of a nursing home. Money paid ahead, or for care after the move, counts as a gift.", cite: { source: "va14", at: "M1450.570" } },
    { name: "Getting a gift back", when: "gifts", text: "When all of it comes back, there is no penalty and the money counts again. When half comes back, the penalty is worked out on the other half.", cite: { source: "va14", at: "M1450.640" } },
    { name: "Undue hardship", when: "gifts", text: "A claim can be made when a penalty is about to be imposed. The state agency decides it, on documents.", cite: { source: "va14", at: "M1450.700" } },
    { name: "A larger share for the spouse", when: "married", text: "A fair hearing can raise the share when it earns too little to bring the spouse up to the monthly maintenance needs.", cite: { source: "usR", at: "1396r-5(e)(2)(C)" } },
  ],
};

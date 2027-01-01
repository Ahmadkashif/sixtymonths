import { expect, type Page, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { words } from "../pdf-text";
import { checkPage, lastMail, linkIn, newEmail, openMenu, password, signIn, signUp } from "./helpers";

// Each run has its own address, so the sign-up limit does not stop the tests.
test.beforeEach(async ({ context }, info) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.1.${info.workerIndex}.${info.parallelIndex + info.testId.charCodeAt(0) + info.testId.charCodeAt(5)}` });
});
const saved = (page: Page) => expect(page.getByText("Saved", { exact: true })).toBeVisible();
/** A phone shows the facts or the routes. A laptop shows both. */
const side = async (page: Page, name: "Facts" | "Routes") => { const b = page.getByRole("button", { name, exact: true }); if (page.viewportSize()!.width < 700) await expect(async () => { await b.click(); await expect(b).toHaveAttribute("aria-pressed", "true", { timeout: 500 }); }).toPass(); };
const tab = async (page: Page, name: string) => { await side(page, "Routes"); await page.getByRole("tab", { name }).click(); await expect(page.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true"); };
const facts = (page: Page) => page.getByRole("region", { name: "Facts" });
const fill = async (page: Page, label: string, value: string, n = 0) => { const box = facts(page).getByLabel(label, { exact: true }).nth(n); await box.fill(value); await box.blur(); };
/** Opens a part of the facts, if it is shut. */
const part = async (page: Page, name: string) => { const p = facts(page).locator("details.part", { has: page.getByRole("heading", { name }) }); if ((await p.getAttribute("open")) === null) await p.locator("> summary").click(); };
async function addCase(page: Page, name: string, state: string, married: boolean, start = "February 2027") {
  await page.goto("/app/new");
  await page.getByLabel("Name of the case").fill(name);
  await page.getByLabel("State").selectOption({ label: state });
  await page.getByLabel("Plan starts").selectOption({ label: start });
  await page.getByLabel("Is there a spouse at home?").selectOption({ label: married ? "Yes" : "No" });
  await page.getByRole("button", { name: "Add the case" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}
const print = async (page: Page, name: string) => {
  const got = page.waitForEvent("download");
  await page.getByRole("button", { name: `Download ${name}` }).click();
  const file = await got; return { name: file.suggestedFilename(), data: readFileSync(await file.path()) };
};
const route = (page: Page, name: string) => page.locator(".routes-pane .route", { has: page.getByRole("heading", { name }) });
const sample = async (page: Page) => { await page.goto("/"); await page.getByRole("button", { name: "Open the sample cases" }).first().click(); await page.waitForURL("**/app"); };

test("an attorney signs up, enters a couple, compares the routes, checks the case, prints it and comes back", async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const email = await signUp(page, "June", "Larkfield Law");
  await expect(page.getByRole("heading", { name: "No cases yet" })).toBeVisible();
  await checkPage(page);
  await addCase(page, "File 2027-8", "Virginia", true);
  await side(page, "Facts");
  await part(page, "Family");
  await facts(page).getByLabel("City or county").selectOption({ label: "Loudoun County" });
  await fill(page, "Age", "78"); await fill(page, "Income a month, before deductions", "2840");
  await fill(page, "Age", "75", 1); await fill(page, "Income a month, before deductions", "1180", 1);
  await part(page, "Care");
  await fill(page, "Private cost a month", "lots");
  await expect(facts(page).getByRole("alert").first()).toBeVisible();
  await fill(page, "Private cost a month", "$12,600");
  await fill(page, "First day in the nursing home", "2026-10-14"); await fill(page, "What the couple held on the first of the month of admission", "236000");
  await part(page, "What they own");
  await page.getByRole("button", { name: "+ Savings" }).click();
  await fill(page, "Value", "208,000");
  await part(page, "Gifts");
  await page.getByRole("button", { name: "+ Gift" }).click();
  await fill(page, "What was given, and to whom", "Roof for a daughter"); await fill(page, "Date", "2024-05-03"); await fill(page, "Value then", "30000");
  await saved(page);
  await checkPage(page);
  await tab(page, "Compare");
  await expect(route(page, "Spend down")).toContainText("Medicaid could begin");
  await expect(route(page, "Spend down")).toContainText("3 months and 2 days, on $30,000");
  await expect(route(page, "Irrevocable trust")).toContainText("No date");
  await checkPage(page);

  // A mistake, taken back.
  const before = await route(page, "Spend down").innerText();
  await side(page, "Facts"); await facts(page).locator(".things summary", { hasText: "208,000" }).click(); await fill(page, "Value", "20,800"); await saved(page);
  await side(page, "Routes"); expect(await route(page, "Spend down").innerText()).not.toBe(before);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => route(page, "Spend down").innerText()).toBe(before);

  await tab(page, "Working");
  await expect(page.getByText("$30,000 / $9,703 = 3 whole months").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /^M1450\.630/ }).first()).toHaveAttribute("href", /^https:/);
  await checkPage(page);
  await tab(page, "Figures"); await expect(page.getByText("December 31, 2027").first()).toBeVisible(); await checkPage(page);

  await tab(page, "Check and print");
  expect(await words((await print(page, "Comparison for the family")).data)).toContain("Draft. No attorney has checked this version");
  await page.getByLabel("Attorney", { exact: true }).fill("June Doe"); await page.getByLabel("Note, printed on the worksheet").fill("Bank letter seen");
  await page.getByRole("button", { name: "Mark as checked" }).click();
  await expect(page.locator(".case-top").getByText("Checked by June Doe")).toBeVisible();
  await saved(page); await checkPage(page);
  const sheet = await print(page, "Attorney's worksheet"), text = await words(sheet.data);
  expect(sheet.name).toMatch(/worksheet\.pdf$/);
  for (const s of ["June Doe", "Bank letter seen", "Roof for a daughter", "$9,703", "M1450.630"]) expect(text).toContain(s);
  expect(await words((await print(page, "Papers to bring")).data)).toContain("Roof for a daughter");
  expect((await print(page, "Month by month")).data.toString()).toContain("February 2027");

  // A fact that changes later takes the check away.
  await side(page, "Facts"); await fill(page, "Private cost a month", "12,700");
  await expect(page.locator(".case-top").getByText("Draft, not checked")).toBeVisible(); await saved(page);

  await openMenu(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  await signIn(page, email);
  await page.getByRole("link", { name: "File 2027-8" }).click();
  await tab(page, "Changes");
  await expect(page.locator(".changes > li").first()).toContainText("Private monthly cost changed from $12,600 to $12,700");
  await expect(page.locator(".changes > li").first()).toContainText(/June, [A-Z][a-z]+ \d+, \d{4}, \d+:\d\d [AP]M [A-Z]/);
  await page.getByRole("button", { name: "Close this case" }).click();
  await page.getByRole("button", { name: "Show 1 closed" }).click();
  await expect(page.getByRole("link", { name: "File 2027-8" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a month without figures gives no date until an owner adds them, with a source", async ({ page }) => {
  await sample(page);
  await page.getByRole("link", { name: "Sample: Luis" }).click();
  await side(page, "Facts"); await part(page, "Family");
  await facts(page).getByLabel("Plan starts").selectOption({ label: "January 2028" });
  await side(page, "Routes");
  await expect(page.getByRole("heading", { name: "No figures for January 2028" })).toBeVisible();
  await expect(page.locator(".routes-pane .route")).toHaveCount(0);
  await checkPage(page);
  await saved(page);
  await page.goto("/app/figures");
  const form = page.locator("form", { has: page.getByRole("button", { name: "Add the figure" }) });
  await form.getByLabel("Amount").fill("11,200"); await form.getByLabel("First day it applies").fill("2028-01-01"); await form.getByLabel("Last day it applies").fill("2028-12-31"); await form.getByLabel("Where you read it").fill("Appendix A-9, January 2028");
  await form.getByRole("button", { name: "Add the figure" }).click();
  await expect(page.getByText("Appendix A-9, January 2028")).toBeVisible();
  await checkPage(page);
});

test("invite a colleague, reset a password, export and delete", async ({ page, browser }) => {
  const email = await signUp(page, "Owner", "Corner Law");
  await addCase(page, "Tract 9", "Florida", false);
  const guest = newEmail("guest");
  await page.goto("/app/settings");
  await page.getByLabel("Email of the person to invite").fill(guest);
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(page.getByText(guest)).toBeVisible();
  const other = await browser.newContext(), theirs = await other.newPage();
  await theirs.goto(linkIn(lastMail(guest)));
  await expect(theirs.getByRole("heading", { name: "Join Corner Law" })).toBeVisible();
  await checkPage(theirs);
  await theirs.getByLabel("Your name").fill("Guest");
  await theirs.getByLabel("Password").fill(password);
  await theirs.getByRole("button", { name: "Create account and join" }).click();
  await expect(theirs.getByRole("link", { name: "Tract 9" })).toBeVisible();
  await theirs.goto("/app/figures");
  await expect(theirs.getByRole("button", { name: "Add the figure" })).toHaveCount(0);
  await theirs.goto("/app/settings");
  await expect(theirs.getByRole("button", { name: "Delete workspace" })).toHaveCount(0);
  // The zone came from the browser when the workspace was made. Only an owner can change it.
  const zone = page.getByRole("combobox", { name: "Time zone" });
  await page.goto("/app/settings"); await expect(zone).toHaveValue(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone));
  await zone.selectOption("America/Los_Angeles"); await page.getByRole("button", { name: "Save time zone" }).click(); await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload(); await expect(zone).toHaveValue("America/Los_Angeles"); await theirs.reload();
  await expect(theirs.getByText("Pacific. An owner can change it.")).toBeVisible(); await expect(theirs.getByRole("combobox", { name: "Time zone" })).toHaveCount(0);
  await other.close();

  await openMenu(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/");
  await page.goto("/forgot");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send me a link" }).click();
  await expect(page.getByText("a link is on its way")).toBeVisible();
  await page.goto(linkIn(lastMail(email)));
  await page.getByLabel("New password").fill("a brand new password");
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/sign-in?reset=1");
  await signIn(page, email, "a brand new password");
  await expect(page.getByRole("link", { name: "Tract 9" })).toBeVisible();

  await page.goto("/app/history");
  await expect(page.getByText("Owner added Tract 9")).toBeVisible();
  await expect(page.getByText("Owner changed the time zone to America/Los_Angeles")).toBeVisible();
  await expect(page.locator("time").first()).toHaveText(/^[A-Z][a-z]+ \d+, \d{4}, \d+:\d\d [AP]M P[SD]T$/);
  await page.goto("/app/settings");
  const zip = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download everything" }).click();
  expect((await zip).suggestedFilename()).toMatch(/\.zip$/);
  await page.getByRole("button", { name: "Delete workspace" }).click();
  await page.getByRole("button", { name: "Yes, delete workspace" }).click();
  await page.waitForURL("**/welcome");
});

test("the sample needs no account, and every screen of it is accessible", async ({ page }) => {
  test.setTimeout(120_000);
  await sample(page);
  await expect(page.getByText("These families are made up")).toBeVisible();
  await checkPage(page);
  for (const [name, says] of [["Sample: Ruth and Walter", "September 1, 2028"], ["Sample: Harold and Joan", "February 3, 2028"], ["Sample: Luis", "October 22, 2028"]]) {
    await page.goto("/app"); await page.getByRole("link", { name }).click();
    await expect(route(page, "Spend down")).toContainText(says);
    for (const t of ["Working", "Figures", "Check and print", "Changes", "Compare"]) { await tab(page, t); await checkPage(page); }
    await side(page, "Facts"); for (const s of await facts(page).locator("details:not([open]) > summary").all()) if (await s.isVisible()) await s.click(); await checkPage(page);
  }
});

test("a check stands when a note is typed before the check is saved", async ({ page }) => {
  await sample(page);
  await page.getByRole("link", { name: "Sample: Luis" }).click();
  await side(page, "Facts"); await part(page, "Notes");
  // The answer to the first save is held until the note is typed.
  let free = () => {}; const typed = new Promise<void>((done) => { free = done; }), sent: string[] = [];
  await page.route("**/api/cases/*", async (route) => { if (route.request().method() !== "PUT") return route.continue(); sent.push(route.request().postData()!); const res = await route.fetch(); await typed; await route.fulfill({ response: res }); });
  await tab(page, "Check and print");
  await page.getByLabel("Attorney", { exact: true }).fill("June Doe"); await page.getByLabel("Note, printed on the worksheet").fill("Bank letter seen"); await page.getByRole("button", { name: "Mark as checked" }).click();
  await side(page, "Facts"); await fill(page, "Notes for the file", "Called the bank"); free();
  await expect.poll(() => sent.length).toBe(2); await saved(page);
  await expect(page.locator(".case-top").getByText("Checked by June Doe")).toBeVisible();
});

test("a check that a changed fact took away stays away, and the attorney can check again", async ({ page }) => {
  await sample(page);
  await page.getByRole("link", { name: "Sample: Harold and Joan" }).click();
  const top = page.locator(".case-top"); await expect(top.getByText("Checked by Lee Sample")).toBeVisible();
  await side(page, "Facts"); await part(page, "Notes"); await part(page, "Care");
  // The answer to the first save is held until the note is typed.
  let free = () => {}; const typed = new Promise<void>((done) => { free = done; }), sent: string[] = [];
  await page.route("**/api/cases/*", async (route) => { if (route.request().method() !== "PUT") return route.continue(); sent.push(route.request().postData()!); const res = await route.fetch(); await typed; await route.fulfill({ response: res }); });
  await fill(page, "Private cost a month", "9,000"); await expect(top.getByText("Draft, not checked")).toBeVisible();
  await fill(page, "Notes for the file", "Called the bank"); free();
  await expect.poll(() => sent.length).toBe(2); await saved(page); await page.reload();
  await expect(top.getByText("Draft, not checked")).toBeVisible();
  await tab(page, "Check and print");
  await page.getByLabel("Attorney", { exact: true }).fill("June Doe"); await page.getByLabel("Note, printed on the worksheet").fill("New cost seen"); await page.getByRole("button", { name: "Mark as checked" }).click();
  await saved(page); await page.reload(); await expect(top.getByText("Checked by June Doe")).toBeVisible();
});

test("the case screen works by keyboard alone", async ({ page }) => {
  await sample(page);
  await page.getByRole("link", { name: "Sample: Harold and Joan" }).click();
  await page.getByRole("tab", { name: "Compare" }).focus();
  await page.keyboard.press("ArrowRight"); await expect(page.getByRole("tab", { name: "Working" })).toBeFocused();
  await page.keyboard.press("End"); await expect(page.getByRole("tab", { name: "Changes" })).toBeFocused();
  await page.keyboard.press("Home"); await expect(page.getByRole("tab", { name: "Compare" })).toBeFocused();
  const slider = page.getByRole("slider"); await slider.focus();
  const had = await page.locator(".routes-pane output").innerText();
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator(".routes-pane output")).not.toHaveText(had);
  await expect(page.locator(".routes-pane output")).toContainText("No penalty");
});

test("the home page is worked out live", async ({ page }) => {
  await page.goto("/");
  const say = page.locator(".opening ~ * output, .planner output").first(), slider = page.getByRole("slider", { name: /Month of filing/ });
  await expect(say).toContainText("Penalty of 7 months and 19 days");
  await slider.press("ArrowRight"); await slider.press("ArrowRight"); await slider.press("ArrowRight");
  await expect(say).not.toContainText("Penalty of 7 months and 19 days");
  const spend = page.locator(".couple .route").first(), was = await spend.innerText();
  await page.getByText("Virginia", { exact: true }).first().click();
  await expect.poll(() => spend.innerText()).not.toBe(was);
});

test("wrong password says so", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.com");
  await page.getByLabel("Password").fill("not the password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Invalid email or password" })).toBeVisible();
});

test("every page is accessible and fits the screen", async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of ["/", "/how-it-works", "/figures", "/pricing", "/method", "/help", "/contact", "/privacy", "/terms", "/sign-up", "/sign-in", "/forgot", "/reset", "/no-such-page"]) { await page.goto(path); await checkPage(page); }
  await signUp(page);
  for (const path of ["/app", "/app/new", "/app/figures", "/app/files", "/app/history", "/app/settings", "/app/account"]) { await page.goto(path); await checkPage(page); }
});

test("a shortfall shows beside the date, in the case list, on the filing line and on the family's sheet", async ({ page }) => {
  await sample(page);
  await expect(page.locator(".cases-list li", { hasText: "Sample: Luis" })).toContainText("$10,250 not covered, from September 2028");
  await page.getByRole("link", { name: "Sample: Luis" }).click();
  await tab(page, "Compare");
  const says = "Savings run out in September 2028. They pay $150,000, and $10,250 of care is not covered. Somebody else would have to pay it.";
  await expect(route(page, "Spend down")).toContainText(says);
  await expect(route(page, "Spend down")).toContainText("$150,000 of care paid from savings first");
  await expect(route(page, "Spend down")).toContainText("Some of the state's figures behind this date end on");
  await expect(page.locator(".planner-says")).toContainText(says);
  await checkPage(page);
  await tab(page, "Check and print");
  expect(await words((await print(page, "Comparison for the family")).data)).toContain(says);
});

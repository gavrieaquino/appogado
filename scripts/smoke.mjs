// Smoke test for the static export (checklists/qa.md).
// 1. Serves out/ locally. 2. Visits every route at 1440x900, 390x844, 375x667 and fails on
// horizontal scroll, console errors or page errors. 3. Runs the end-to-end demo (D42): client sends a
// brief → routed to matching lawyers → the signed-in lawyer offers pro bono → the client confirms →
// second conflict check → matter and appointment → hours logged → shown on ULAS; then a pro bono pool
// matter end to end, and a Q&A question through moderation.
// 4. Saves screenshots to docs/screens/. Run after `npm run build`: npm run smoke
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const OUT = "out";
const SHOTS = "docs/screens";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
if (!existsSync(OUT)) { console.error("Run npm run build first."); process.exit(1); }
mkdirSync(SHOTS, { recursive: true });

const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = join(OUT, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

const ROUTES = ["/", "/app/", "/describe/", "/describe/review/", "/sent/", "/matches/", "/find/", "/find/?kind=clinic&near=Cubao%20(Socorro)", "/for-lawyers/", "/for-lawyers/join/", "/qa/",
  "/app/inbox/", "/app/inbox/brief/?id=b03", "/app/inbox/brief/?id=b02", "/app/pool/", "/app/matters/", "/app/matters/m/?id=m01", "/app/clients/",
  "/app/ulas/", "/app/ulas/report/", "/app/firm/", "/app/bookings/", "/app/account/", "/admin/verification/", "/admin/qa/", "/ask/", "/app/assistant/", "/evidence/", "/admin/test/"];
const SIZES = [[1440, 900], [390, 844], [375, 667]];
const failures = [];
const fail = (m) => { failures.push(m); console.log("  FAIL", m); };

const browser = await chromium.launch();
// OpenStreetMap tiles are not reachable from CI sandboxes; serve a blank tile so the map code
// still runs. A real browser loads the real tiles.
const BLANK_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64");
const stubTiles = (ctx) => ctx.route("https://tile.openstreetmap.org/**", (r) => r.fulfill({ status: 200, contentType: "image/png", body: BLANK_PNG }));

// 1. Every route, every size
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await stubTiles(ctx);
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  page.on("pageerror", (e) => errs.push(String(e)));
  for (const r of ROUTES) {
    errs.length = 0;
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) fail(`${w}px ${r}: horizontal scroll (${sw}px)`);
    if (errs.length) fail(`${w}px ${r}: console errors: ${errs.join(" | ").slice(0, 300)}`);
    const small = await page.evaluate(() => [...document.querySelectorAll("a.btn, button.btn, label:has(> input[type=radio]), select, .input")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 38; }).length);
    if (small) fail(`${w}px ${r}: ${small} controls under 38px tall`);
  }
  console.log(`ok   ${w}x${h}: ${ROUTES.length} routes visited`);
  await ctx.close();
}

// 2. End-to-end demo at desktop size
// Wait for count-ups and fades to settle so screenshots show final values.
const shot = async (page, name) => { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false }); };
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const step = async (name, fn) => { try { await fn(); console.log(`ok   e2e: ${name}`); } catch (e) { fail(`e2e ${name}: ${String(e).split("\n")[0]}`); } };

  await step("home renders and switches to Filipino", async () => {
    await page.goto(BASE + "/");
    await shot(page, "01-client-home");
    await page.getByRole("radio", { name: "Filipino" }).check();
    await page.getByRole("heading", { name: /beripikadong abogado sa pilot ng Quezon City/ }).waitFor();
    await shot(page, "01b-client-home-filipino");
    await page.getByRole("radio", { name: "English" }).check();
  });
  await step("consent needs three yes answers", async () => {
    await page.goto(BASE + "/describe/");
    const cont = page.getByRole("button", { name: "Continue" });
    if ((await cont.getAttribute("aria-disabled")) !== "true") throw new Error("Continue not marked aria-disabled before consent");
    await cont.click({ force: true }); // validate on click: explains and stays on the step
    await page.getByText("A brief can only be made and sent with a yes to all three").waitFor();
    for (const r of await page.getByRole("radio", { name: "Yes" }).all()) await r.check();
    await shot(page, "02-consent");
    await cont.click();
  });
  await step("story with example finds personal details", async () => {
    await page.getByRole("button", { name: "Fill in an example" }).click();
    await page.getByRole("button", { name: "Check for personal details" }).click();
    await page.getByText(/details will be hidden/).waitFor();
    await shot(page, "03-redaction");
    await page.getByRole("button", { name: "Make my brief" }).click();
    await page.waitForURL("**/describe/review/", { timeout: 10000 });
  });
  await step("brief review shows notice and template line", async () => {
    await page.getByRole("heading", { name: "This is what a lawyer will see" }).waitFor();
    if (!(await page.locator("[data-notice]").count())) throw new Error("no info-not-advice notice");
    await page.getByText("made from a template, not by AI").waitFor();
    if (await page.getByText("0917").count()) throw new Error("phone number not redacted in brief");
    await shot(page, "04-brief-review");
  });
  let briefUrl = "";
  await step("send to matching lawyers from a chosen area", async () => {
    await page.getByLabel("Your area (optional)").selectOption("Cubao (Socorro)");
    await page.getByRole("button", { name: "Send to matching lawyers" }).click();
    await page.getByRole("heading", { name: "Your brief was sent" }).waitFor();
    await page.getByText(/Sent to 3 matching lawyers/).waitFor();
    const replies = page.getByRole("region", { name: "Replies so far" });
    await replies.getByText("Offered to help").waitFor();
    await replies.getByText("Passed").waitFor();
    if (await page.getByText(/Roll/).count()) throw new Error("a lawyer's details shown before they offered");
    await shot(page, "05-sent-status");
  });
  await step("brief arrives only in the inbox of a lawyer it was routed to", async () => {
    await page.goto(BASE + "/app/inbox/");
    await page.getByRole("heading", { name: /4 new briefs/ }).waitFor();
    await page.getByText(/From this demo/).first().waitFor();
    if (await page.getByText(/Sent to Atty/).count()) throw new Error("inbox shows briefs addressed to other lawyers");
    await shot(page, "06-lawyer-inbox");
    await page.locator("li", { has: page.getByText(/From this demo/) }).getByRole("link").first().click();
    await page.waitForURL("**/app/inbox/brief/**");
    briefUrl = page.url();
  });
  await step("offer is locked until the conflict check, then offer pro bono", async () => {
    const off = page.getByRole("button", { name: "Offer to take it pro bono" });
    if ((await off.getAttribute("aria-disabled")) !== "true") throw new Error("offer not locked before conflict check");
    await off.click({ force: true }); // locked: focus goes to the conflict check, nothing is offered
    if (await page.getByText(/You offered to take this/).count()) throw new Error("offered without conflict check");
    if (!(await page.evaluate(() => document.activeElement?.getAttribute("name") === "conflict"))) throw new Error("focus did not move to the conflict check");
    await page.getByRole("radio", { name: "No conflict" }).check();
    await shot(page, "07-brief-decision");
    await off.click();
    await page.getByText("You offered to take this as pro bono. Waiting for the client to confirm.").waitFor();
  });
  await step("client sees identical cards of the lawyers who offered and confirms one", async () => {
    await page.goto(BASE + "/sent/");
    await page.getByRole("link", { name: "See who offered and choose" }).click();
    await page.getByRole("heading", { name: "Lawyers who offered to help" }).waitFor();
    await page.getByText(/Listed by distance from Cubao \(Socorro\)/).waitFor();
    const cards = await page.locator("article").count();
    if (cards !== 2) throw new Error(`expected 2 offering lawyers, got ${cards}`);
    await shot(page, "05b-matches");
    await page.getByRole("button", { name: "Choose Atty. Andrea Villanueva" }).click();
    await page.getByRole("button", { name: "Confirm and share" }).click(); // validate on click
    await page.getByText("Write your name.").waitFor();
    await page.getByLabel("Your name").fill("Sample Client");
    await page.getByLabel("Mobile number").fill("0917 000 0000");
    await page.getByRole("button", { name: "Confirm and share" }).click();
    await page.getByText(/You chose Atty. Andrea Villanueva/).waitFor();
  });
  await step("second conflict check on the client's name opens the matter", async () => {
    await page.goto(briefUrl);
    await page.getByText("Sample Client").waitFor();
    const open = page.getByRole("button", { name: "Open the matter" });
    if ((await open.getAttribute("aria-disabled")) !== "true") throw new Error("matter opens before the second check");
    await page.getByRole("radio", { name: "No conflict" }).check();
    await open.click();
    await page.getByText("Matter open, pro bono.").waitFor();
  });
  await step("schedule and close the appointment, log 2 hours", async () => {
    await page.goto(BASE + "/app/bookings/");
    const row = page.locator("li", { has: page.getByText("From this demo") }).first();
    await row.getByRole("button", { name: "Schedule" }).click();
    await row.getByRole("button", { name: "Save" }).click();
    await row.getByRole("button", { name: "Close appointment" }).click();
    await row.getByLabel("How long did this take?").fill("2");
    await row.getByRole("button", { name: "Close and log hours" }).click();
    await row.getByText(/2 hours logged to ULAS/).waitFor();
    await shot(page, "08-bookings");
  });
  await step("matters and clients list the confirmed client only", async () => {
    await page.goto(BASE + "/app/matters/");
    await page.getByRole("heading", { name: /^3 open matters, 2 pro bono\./ }).waitFor();
    await shot(page, "22-matters");
    await page.goto(BASE + "/app/clients/");
    await page.getByText("Sample Client", { exact: true }).waitFor();
    await shot(page, "23-clients");
  });
  await step("ULAS shows 24 of 60 hours and the solo minimum", async () => {
    await page.goto(BASE + "/app/ulas/");
    await page.getByRole("heading", { name: /^24 of 60 hours logged\. 6 more hours must be your own service \(30-hour minimum/ }).waitFor();
    await shot(page, "09-ulas");
    await page.getByLabel(/Through a registered organization/).check();
    await page.getByRole("heading", { name: /Your 15-hour personal minimum is met\./ }).waitFor();
    await page.getByLabel(/On my own/).check();
    await page.getByRole("heading", { name: /30-hour minimum/ }).waitFor();
    await page.goto(BASE + "/app/ulas/report/");
    await shot(page, "10-ulas-report");
  });
  await step("lawyer landing and firm view render", async () => {
    await page.goto(BASE + "/for-lawyers/");
    await shot(page, "11-for-lawyers");
    await page.goto(BASE + "/app/firm/");
    await page.getByRole("heading", { name: /2 of 4 covered lawyers/ }).waitFor();
    await shot(page, "12-firm");
  });
  await step("pro bono pool: offer, partner confirms, matter opens, hours carry the partner's evidence", async () => {
    await page.goto(BASE + "/app/pool/");
    await page.getByRole("heading", { name: /^3 matters wait for a volunteer lawyer\. 2 referred by partners, 1 still to check/ }).waitFor();
    await shot(page, "24-pool");
    await page.getByRole("link", { name: "Father stopped paying child support" }).click();
    if (await page.getByRole("button", { name: /paid matter/ }).count()) throw new Error("pool matter offers a paid option");
    await page.getByRole("radio", { name: "No conflict" }).check();
    await page.getByRole("button", { name: "Offer to take it pro bono" }).click();
    await page.getByText(/Waiting for Sample University Legal Aid Clinic to confirm/).waitFor();
    await page.getByRole("button", { name: "Simulate the partner's confirmation (demo)" }).click();
    await page.getByRole("radio", { name: "No conflict" }).check();
    await page.getByRole("button", { name: "Open the matter" }).click();
    await page.getByText("Matter open, pro bono.").waitFor();
    await page.goto(BASE + "/app/bookings/");
    const row = page.locator("li", { has: page.getByText("Father stopped paying child support") }).first();
    await row.getByRole("button", { name: "Schedule" }).click();
    await row.getByRole("button", { name: "Save" }).click();
    await row.getByRole("button", { name: "Close appointment" }).click();
    await row.getByLabel("How long did this take?").fill("1");
    await row.getByRole("button", { name: "Close and log hours" }).click();
    await page.goto(BASE + "/app/matters/m/?id=b02");
    await page.getByText(/Referred by Sample University Legal Aid Clinic/).waitFor();
    await page.getByText(/Partner confirmed legal aid/).waitFor();
    await shot(page, "25-matter");
  });
  await step("Q&A: personal details are refused, a general question goes through moderation", async () => {
    await page.goto(BASE + "/qa/");
    if (!(await page.locator("[data-notice]").count())) throw new Error("no info-not-advice notice on Q&A");
    if (await page.getByText(/Atty\./).count()) throw new Error("Q&A names a lawyer");
    await page.getByLabel("Your question").fill("Can my landlord evict me? Text me on 0917 123 4567");
    await page.getByRole("button", { name: "Send for moderation" }).click();
    await page.getByText(/Remove personal details first: \[PHONE\]/).waitFor();
    await page.getByLabel("Your question").fill("Can a landlord keep the deposit for normal wear and tear?");
    await page.getByRole("button", { name: "Send for moderation" }).click();
    await page.getByText("Waiting for a moderator").waitFor();
    await shot(page, "26-qa");
    await page.goto(BASE + "/admin/qa/");
    await page.getByRole("heading", { name: /^1 question waits for review/ }).waitFor();
    await shot(page, "27-qa-moderation");
    await page.getByRole("button", { name: "Approve" }).click();
    await page.goto(BASE + "/qa/");
    await page.getByText(/Approved\. Waiting for a volunteer lawyer/).waitFor();
  });
  await ctx.close();
}

// 3. Free legal help near you (D43): GPS inside QC, area picker, outside QC, denied, phone map; no lawyers
{
  const DILIMAN = { latitude: 14.656, longitude: 121.065 };
  const run = async (name, opts, fn) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, ...opts });
    await stubTiles(ctx);
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    try { await fn(page); if (errs.length) throw new Error(errs.join(" | ")); console.log(`ok   near: ${name}`); }
    catch (e) { fail(`near ${name}: ${String(e).split("\n")[0]}`); }
    await ctx.close();
  };
  await run("GPS in Diliman finds the nearest law clinic and draws the map", { permissions: ["geolocation"], geolocation: DILIMAN }, async (page) => {
    await page.goto(BASE + "/find/?kind=clinic");
    await page.getByRole("button", { name: "Use my location" }).click();
    await page.locator("#mp-answer").getByText("Sample University Legal Aid Clinic, UP Campus (Diliman)").waitFor();
    await page.locator(".ap-you").waitFor();
    if (await page.getByText(/Atty\./).count()) throw new Error("a lawyer is listed on the help-near-you map");
    await page.getByRole("button", { name: "More options" }).click();
    await page.getByRole("dialog", { name: "More options" }).getByText("Go to").waitFor();
    await page.keyboard.press("Escape");
    if ((await page.getByRole("button", { name: "More options" }).getAttribute("aria-expanded")) !== "false") throw new Error("Esc did not close the drawer");
    const ranks = await page.locator(".ap-rank").count();
    if (ranks !== 2) throw new Error(`expected 2 numbered law clinics, got ${ranks}`);
    if (page.url().includes("14.6") || page.url().includes("121.0")) throw new Error("GPS position leaked into the URL");
    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    if (/14\.65|121\.06/.test(stored)) throw new Error("GPS position stored in the browser");
    const first = await page.locator("li[id^=row-] button").first().innerText();
    if (!/Sample University/.test(first)) throw new Error(`first row should be the nearest clinic, got ${first}`);
    await shot(page, "17-near-you-map");
  });
  await run("choosing an area needs no GPS and goes in the URL", {}, async (page) => {
    await page.goto(BASE + "/find/");
    await page.getByLabel("Your barangay or area in Quezon City").selectOption("Fairview");
    await page.locator("#mp-answer").getByText("Sample Community Paralegal Center, Novaliches Proper").waitFor();
    if (!page.url().includes("near=Fairview")) throw new Error("area not in URL");
  });
  await run("GPS outside Quezon City is not used", { permissions: ["geolocation"], geolocation: { latitude: 14.5547, longitude: 121.0244 } }, async (page) => {
    await page.goto(BASE + "/find/");
    await page.getByRole("button", { name: "Use my location" }).click();
    await page.getByText(/outside Quezon City/).waitFor();
    if (await page.locator(".ap-you").count()) throw new Error("a location outside the pilot was used");
  });
  await run("denied location falls back to choosing an area", {}, async (page) => {
    await page.goto(BASE + "/find/");
    await page.getByRole("button", { name: "Use my location" }).click();
    await page.getByText(/location is off or was not allowed/).waitFor({ timeout: 15000 });
  });
  await run("phone: the column is a sheet whose peek is the answer", { viewport: { width: 390, height: 844 }, hasTouch: true }, async (page) => {
    await page.goto(BASE + "/find/?near=Cubao%20(Socorro)");
    await page.locator("#mp-answer").getByText(/Public Attorney's Office, QC district \(sample point\), Kamuning/).waitFor();
    const handle = page.getByRole("button", { name: "Show places" });
    if ((await handle.getAttribute("aria-expanded")) !== "false") throw new Error("sheet should start at peek");
    if (!(await page.locator("#mp-answer").isVisible())) throw new Error("answer not visible in the peek");
    await shot(page, "18-phone-near-you-peek");
    await handle.click(); // peek -> half
    await page.getByRole("button", { name: "Show all places" }).waitFor();
    await page.locator("#row-p02 button").first().waitFor({ state: "visible" });
    await shot(page, "19-phone-near-you-half");
    await page.getByRole("button", { name: "Show all places" }).click(); // half -> full
    await page.getByRole("button", { name: "Show the map" }).waitFor();
    await shot(page, "20-phone-near-you-full");
    // drag down hard from full: a flick moves one snap down (full -> half)
    const box = await page.getByRole("button", { name: "Show the map" }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + 200, { steps: 2 });
    await page.mouse.up();
    await page.getByRole("button", { name: "Show all places" }).waitFor();
  });
}

// 4. Lawyer Today (bento) and a reduced-motion pass
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + "/app/");
    await page.getByRole("heading", { name: /3 new briefs, 2 urgent\. 22 of 60 ULAS hours/ }).waitFor();
    if ((await page.locator("section[aria-labelledby^=t-]").count()) !== 6) throw new Error("expected 6 bento tiles");
    await shot(page, "21-lawyer-today");
    console.log("ok   today: bento with answer line");
  } catch (e) { fail(`today: ${String(e).split("\n")[0]}`); }
  await ctx.close();
  const rm = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", hasTouch: true });
  const p2 = await rm.newPage();
  try {
    await p2.goto(BASE + "/app/");
    const moving = await p2.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getComputedTiming().duration ?? 0) > 1).length);
    if (moving) throw new Error(`${moving} animations running under reduced motion`);
    await p2.goto(BASE + "/find/?near=Cubao%20(Socorro)");
    await p2.getByRole("button", { name: "Show places" }).click();
    await p2.getByRole("button", { name: "Show all places" }).waitFor();
    console.log("ok   reduced motion: no running animations, sheet still works");
  } catch (e) { fail(`reduced motion: ${String(e).split("\n")[0]}`); }
  await rm.close();
}

// 5. Phone: bottom sheet on the brief and the tab bar
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + "/app/inbox/brief/?id=b03");
    await page.getByText("Decide on this brief").waitFor();
    if (await page.getByRole("radio", { name: "No conflict" }).isVisible()) throw new Error("sheet open before tap");
    await shot(page, "13-phone-brief-peek");
    await page.getByRole("button", { name: "Show decision" }).click();
    await page.getByRole("radio", { name: "No conflict" }).waitFor({ state: "visible" });
    await shot(page, "14-phone-brief-open");
    await page.goto(BASE + "/");
    await shot(page, "15-phone-home");
    await page.goto(BASE + "/app/ulas/");
    await shot(page, "16-phone-ulas");
    console.log("ok   phone: bottom sheet and tab bar");
  } catch (e) { fail(`phone: ${String(e).split("\n")[0]}`); }
  await ctx.close();
}

// 6. Chat assistants (decision D34): intake by chat ends in the brief review; lawyer answers match the screens
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = [];
  let at = "";
  page.on("pageerror", (e) => errs.push(String(e)));
  const say = async (wait, chip) => { await page.getByText(wait).last().waitFor(); await page.getByRole("button", { name: chip, exact: true }).click(); };
  try {
    at = 'await page.goto(BASE + "/ask/");';
    await page.goto(BASE + "/ask/");
    if (!(await page.locator("[data-notice]").count())) throw new Error("no info-not-advice notice");
    at = 'await say("I follow a script", "Tell my problem");';
    await say("I follow a script", "Tell my problem");
    at = 'await say("Keep what you write", "Yes");';
    await say("Keep what you write", "Yes");
    at = 'await say("Let the brief tool read it", "Yes");';
    await say("Let the brief tool read it", "Yes");
    at = 'await say("Send the brief only", "Yes");';
    await say("Send the brief only", "Yes");
    at = 'await say("What happened?", "Use an example story");';
    await say("What happened?", "Use an example story");
    at = 'await say("When did you stop working there", "Skip");';
    await say("When did you stop working there", "Skip");
    at = 'await say("What do you want to happen?", "Use an example sto';
    await say("What do you want to happen?", "Use an example story");
    at = 'await say("Who is on the other side?", "Use an example story';
    await say("Who is on the other side?", "Use an example story");
    at = 'await say("Is there a date", "No date");';
    await say("Is there a date", "No date");
    at = 'await say("Choose your city", "Quezon City");';
    await say("Choose your city", "Quezon City");
    at = 'await page.getByText("details will be hidden").last().waitFo';
    await page.getByText("details will be hidden").last().waitFor();
    at = 'await shot(page, "30-chat-summary");';
    await shot(page, "30-chat-summary");
    at = 'await page.getByRole("button", { name: "Make my brief", exac';
    await page.getByRole("button", { name: "Make my brief", exact: true }).click();
    at = 'await page.waitForURL("**/describe/review/", { timeout: 1000';
    await page.waitForURL("**/describe/review/", { timeout: 10000 });
    at = 'await page.getByRole("heading", { name: "This is what a lawy';
    await page.getByRole("heading", { name: "This is what a lawyer will see" }).waitFor();
    if (await page.getByText("0917").count()) throw new Error("phone number not redacted in brief");
    console.log("ok   chat: intake by chat reaches the brief review");

    at = 'await page.goto(BASE + "/ask/");';
    await page.goto(BASE + "/ask/");
    at = 'await page.getByRole("button", { name: "Start over" }).click';
    await page.getByRole("button", { name: "Start over" }).click();
    at = 'await say("I follow a script", "Ask a question");';
    await say("I follow a script", "Ask a question");
    at = 'await page.getByText("What would you like to know?").waitFor';
    await page.getByText("What would you like to know?").waitFor();
    at = 'await page.getByLabel("Your message").fill("Should I sue the';
    await page.getByLabel("Your message").fill("Should I sue the lending app?");
    at = 'await page.keyboard.press("Enter");';
    await page.keyboard.press("Enter");
    at = 'await page.getByText("I cannot say what you should do in you';
    await page.getByText("I cannot say what you should do in your own case").waitFor();
    at = 'await page.getByRole("button", { name: "Tell my problem", ex';
    await page.getByRole("button", { name: "Tell my problem", exact: true }).waitFor();
    at = 'await page.getByLabel("Your message").fill("When should I ge';
    await page.getByLabel("Your message").fill("When should I get my final pay?");
    at = 'await page.getByRole("button", { name: "Send" }).click();';
    await page.getByRole("button", { name: "Send" }).click();
    at = 'await page.getByText("Labor Advisory No. 06").waitFor();';
    await page.getByText("Labor Advisory No. 06").waitFor();
    at = 'await shot(page, "31-chat-question");';
    await shot(page, "31-chat-question");
    console.log("ok   chat: advice question refused, general question answered");

    at = 'await page.goto(BASE + "/app/assistant/");';
    await page.goto(BASE + "/app/assistant/");
    at = 'await page.getByRole("button", { name: "Where am I on ULAS?"';
    await page.getByRole("button", { name: "Where am I on ULAS?" }).click();
    at = 'await page.getByText(/^22 of 60 ULAS hours/).waitFor();';
    await page.getByText(/^22 of 60 ULAS hours/).waitFor();
    at = 'await page.getByLabel("Your question").fill("anything urgent';
    await page.getByLabel("Your question").fill("anything urgent in my inbox?");
    at = 'await page.keyboard.press("Enter");';
    await page.keyboard.press("Enter");
    at = 'await page.getByText(/new briefs?, \\d+ urgent/).last().waitF';
    await page.getByText(/new briefs?, \d+ urgent/).last().waitFor();
    at = 'await shot(page, "32-lawyer-assistant");';
    await shot(page, "32-lawyer-assistant");
    if (errs.length) throw new Error(errs.join(" | "));
    console.log("ok   chat: lawyer assistant answers from the demo data");
  } catch (e) { fail(`chat at ${at}: ${String(e).split("\n")[0]}`); }
  await ctx.close();
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const p3 = await phone.newPage();
  try {
    await p3.goto(BASE + "/ask/");
    await p3.getByText("I follow a script").waitFor();
    await p3.getByRole("button", { name: "Ask a question", exact: true }).click();
    await p3.getByText("What would you like to know?").waitFor();
    const box = await p3.getByLabel("Your message").boundingBox();
    if (!box || box.y + box.height > 844 - 64) throw new Error("chat input hidden behind the tab bar");
    await shot(p3, "33-phone-chat");
    console.log("ok   chat: phone layout keeps the input above the tab bar");
  } catch (e) { fail(`chat phone: ${String(e).split("\n")[0]}`); }
  await phone.close();
}

// 7. Test sessions (grill H9–H11): facilitator starts a session, the banner shows the card,
// the lawyer brief test records the planted conflict, and the console counts it.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = [];
  let at = "";
  page.on("pageerror", (e) => errs.push(String(e)));
  try {
    at = "evidence page";
    await page.goto(BASE + "/evidence/");
    await page.getByRole("heading", { name: /^0 of 10 experiments run\./ }).waitFor();
    await shot(page, "34-evidence");
    at = "client session start";
    await page.goto(BASE + "/admin/test/");
    await page.getByLabel("Participant code").fill("Juan");
    await page.getByRole("button", { name: "Reset the demo and start" }).click();
    await page.getByText("Use a code like P03.").waitFor();
    await page.getByLabel("Participant code").fill("P01");
    await page.getByRole("button", { name: "Reset the demo and start" }).click();
    await page.waitForURL((u) => new URL(u).pathname === "/");
    await page.getByRole("region", { name: "Test session" }).getByText("Test session P01").waitFor();
    await page.getByText("Read the card").click();
    await page.getByText(/cashier at a bakery in Cubao/).waitFor();
    await shot(page, "35-test-banner");
    at = "client session end";
    await page.getByRole("link", { name: "End session" }).click();
    await page.getByRole("button", { name: "Reset the demo and start" }).waitFor();
    at = "lawyer session";
    await page.getByLabel(/A lawyer/).check();
    await page.getByLabel("Participant code").fill("L01");
    await page.getByRole("button", { name: "Reset the demo and start" }).click();
    await page.waitForURL("**/app/inbox/");
    await page.goto(BASE + "/app/inbox/brief/?id=b03");
    await page.getByLabel("Yes, there is a conflict").check();
    await page.getByRole("button", { name: "Save test answer" }).click();
    await page.getByText("Choose yes or no first.").waitFor();
    await page.getByLabel("Yes", { exact: true }).check();
    await page.getByLabel("Amounts of money").check();
    await page.getByRole("button", { name: "Save test answer" }).click();
    await page.getByText("Answer saved for this session.").waitFor();
    await shot(page, "36-brief-test");
    at = "console counts";
    await page.goto(BASE + "/admin/test/");
    await page.getByRole("button", { name: "End session" }).click();
    await page.getByRole("cell", { name: "1 of 1" }).waitFor();
    await page.getByRole("cell", { name: "100% of 1" }).waitFor();
    await page.getByRole("cell", { name: "L01" }).waitFor();
    await shot(page, "37-test-console");
    if (errs.length) throw new Error(errs.join(" | "));
    console.log("ok   test sessions: banner, brief test and console counts");
  } catch (e) { fail(`test sessions at ${at}: ${String(e).split("\n")[0]}`); }
  await ctx.close();
}

// 3. Lawyer sign-up and verification (D47), client files (D48)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  const step = async (name, fn) => { try { await fn(); console.log(`ok   ${name}`); } catch (e) { fail(`${name}: ${String(e).split("\n")[0]}`); } };
  const photo = { name: "photo.png", mimeType: "image/png", buffer: BLANK_PNG };
  await step("sign-up validates on click, then waits for the Law List check", async () => {
    await page.goto(BASE + "/for-lawyers/join/");
    await page.getByRole("button", { name: "Send for verification" }).click();
    await page.getByText("Enter your first name.").waitFor();
    if ((await page.evaluate(() => document.activeElement?.id)) !== "j-first") throw new Error("focus did not move to the first problem");
    await page.getByLabel("First name").fill("Ana");
    await page.getByLabel("Surname").fill("Reyes");
    await page.getByLabel("Roll of Attorneys number").fill("12345");
    await page.getByLabel("Year you signed the Roll").fill("2015");
    await page.getByLabel("IBP chapter").fill("Quezon City");
    await page.locator("#j-id").setInputFiles(photo);
    await page.locator("#j-area-0").check(); // Family
    await page.locator("#j-lang-1").check(); // Filipino
    await page.getByLabel(/Barangay of your office/).selectOption("Fairview");
    await page.locator("#j-c1").check();
    await page.locator("#j-c2").check();
    await page.getByRole("button", { name: "Send for verification" }).click();
    await page.getByText(/Use the demo format SAMPLE-/).waitFor(); // a real-looking roll number is refused
    await page.getByLabel("Roll of Attorneys number").fill("SAMPLE-0420");
    await page.getByRole("button", { name: "Send for verification" }).click();
    await page.getByRole("heading", { name: /Waiting for the roll number check/ }).waitFor();
    await shot(page, "38-join-sent");
  });
  await step("admin approves only after the Law List check; the lawyer sees the date", async () => {
    await page.goto(BASE + "/admin/verification/");
    const row = page.locator("tr", { hasText: "Signed up in this demo" });
    await row.getByRole("button", { name: "Approve" }).click({ force: true }); // aria-disabled: validate on click
    await row.getByText("Check the SC Law List first.").waitFor();
    await row.getByRole("checkbox").check();
    await row.getByRole("button", { name: "Approve" }).click();
    await row.getByText(/Roll number checked/).waitFor();
    await page.getByRole("heading", { name: "Re-checks", exact: true }).waitFor();
    await shot(page, "39-verification");
    await page.goto(BASE + "/for-lawyers/join/");
    await page.getByRole("heading", { name: /Roll number checked on .* Next check due/ }).waitFor();
    await shot(page, "40-join-verified");
  });
  await step("client attaches a photo; sharing it needs a tick; lawyers see only a label", async () => {
    await page.goto(BASE + "/describe/");
    for (const r of await page.getByRole("radio", { name: "Yes" }).all()) await r.check();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Fill in an example" }).click();
    await page.locator("#files").setInputFiles(photo);
    await page.getByText("Photo 1").first().waitFor();
    await page.getByRole("button", { name: "Check for personal details" }).click();
    await page.getByText("Tick the box to share these files, or remove them.").waitFor();
    await page.locator("#files-ok").check();
    await shot(page, "41-describe-files");
    await page.getByRole("button", { name: "Check for personal details" }).click();
    await page.getByRole("button", { name: "Make my brief" }).click();
    await page.waitForURL("**/describe/review/", { timeout: 10000 });
    await page.getByText("Files are shown only to the lawyer the client chooses.").waitFor();
    if (await page.getByText("photo.png").count()) throw new Error("a file name reached the brief");
    await shot(page, "42-review-files");
    if (errs.length) throw new Error(errs.join(" | "));
  });
  await ctx.close();
}

await browser.close();
server.close();
if (failures.length) { console.error(`\n${failures.length} smoke failure(s).`); process.exit(1); }
console.log("\nSmoke test passed.");

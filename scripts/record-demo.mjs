import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

// Records the demo path as a video (npm run demo:video, after npm run build).
// Writes docs/demo/appogado-demo.mp4 (needs ffmpeg). Sample data only.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
const OUT = new URL("../out", import.meta.url).pathname;
const VID = mkdtempSync(join(tmpdir(), "appogado-video-"));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".txt": "text/plain" };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = join(OUT, p);
  try { if ((await stat(f)).isDirectory()) f = join(f, "index.html"); } catch { f = join(OUT, p.replace(/\/$/, "") + ".html"); }
  try { const b = await readFile(f); res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404); res.end("nf"); }
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: VID, size: { width: 1440, height: 900 } } });
// Block map tiles (not reachable here); the map keeps its base colour.
await ctx.route(/tile\.openstreetmap\.org/, (r) => r.fulfill({ status: 204, body: "" }));
// A visible cursor and click ring for the video.
await ctx.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const c = document.createElement("div");
    c.style.cssText = "position:fixed;z-index:2147483647;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,20,20,.28);border:2px solid rgba(255,255,255,.9);box-shadow:0 0 0 1px rgba(0,0,0,.35);pointer-events:none;transition:transform .12s;";
    document.body.appendChild(c);
    addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; }, true);
    addEventListener("mousedown", () => { c.style.transform = "scale(.7)"; }, true);
    addEventListener("mouseup", () => { c.style.transform = "scale(1)"; }, true);
  });
});
const page = await ctx.newPage();

const wait = (ms) => page.waitForTimeout(ms);
const glide = async (x, y, steps = 28) => { await page.mouse.move(x, y, { steps }); };
const to = async (loc, steps = 28) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); await glide(b.x + b.width / 2, b.y + b.height / 2, steps); return b; };
const click = async (loc, pause = 500) => { await to(loc); await wait(180); await page.mouse.down(); await page.mouse.up(); await wait(pause); };

// 1. Home
await page.goto(BASE + "/");
await glide(900, 300, 10);
await wait(1500);
const cta = page.getByRole("link", { name: "Describe your problem" });
const b = await to(cta, 35);
for (const [dx, dy] of [[-0.4, -0.35], [0.45, 0.3], [-0.2, 0.4], [0.35, -0.3], [0, 0]]) await glide(b.x + b.width / 2 + dx * b.width, b.y + b.height / 2 + dy * b.height, 18);
await wait(400);
await click(page.getByText("Filipino", { exact: true }).first(), 1300);
await click(page.getByText("English", { exact: true }).first(), 1000);
await click(page.getByRole("button", { name: /What is a brief/ }), 2000);
await page.keyboard.press("Escape");
await wait(400);

// 2. Describe, consent, example, redaction, brief
await click(cta, 1200);
for (const r of await page.getByRole("radio", { name: "Yes" }).all()) await click(r, 350);
await click(page.getByRole("button", { name: "Continue" }), 1000);
await click(page.getByRole("button", { name: "Fill in an example" }), 1400);
await click(page.getByRole("button", { name: "Check for personal details" }), 2200);
await click(page.getByRole("button", { name: "Make my brief" }), 400);
await page.waitForURL("**/describe/review/", { timeout: 15000 });
await wait(2200);
await page.mouse.wheel(0, 380); await wait(1400);

// 3. Pro bono: button to progress
await click(page.locator("aside button.btn", { hasText: "Ask for free help" }), 700);
await click(page.getByRole("button", { name: "Send for pro bono help" }), 0);
await page.waitForURL("**/sent/**", { timeout: 15000 });
await wait(2200);

// 4. Lawyer side: Today, Inbox glide, search expand, a brief
await page.goto(BASE + "/app/");
await glide(900, 400, 12);
await wait(2600);
await click(page.getByRole("link", { name: "Inbox" }).first(), 1300);
await click(page.getByRole("tab", { name: /Asked for more/ }), 700);
await click(page.getByRole("tab", { name: /Accepted/ }), 700);
await click(page.getByRole("tab", { name: /New/ }), 900);
await click(page.getByRole("button", { name: "Search briefs" }), 500);
await page.keyboard.type("final", { delay: 110 });
await wait(1500);
await page.keyboard.press("Escape");
await wait(800);
// Open the brief this demo just sent (falls back to the first brief if routing put it elsewhere).
const mine = page.locator("main li", { has: page.getByText(/From this demo/) }).getByRole("link");
await click((await mine.count()) ? mine.first() : page.locator("main li a").first(), 1800);
await page.mouse.wheel(0, 260); await wait(900);
await click(page.getByRole("radio", { name: "No conflict" }), 1100);
await click(page.getByRole("button", { name: "Accept as pro bono" }), 600);
await page.getByText("You accepted this as pro bono.").first().scrollIntoViewIfNeeded();
await wait(2600);

// 5. Hold to reset
const reset = page.getByRole("button", { name: /Reset demo/ }).first();
await to(reset);
await wait(300);
await page.mouse.down(); await wait(1300); await page.mouse.up();
await wait(2500);

const video = page.video();
await ctx.close();
const raw = await video.path();
const dest = new URL("../docs/demo/", import.meta.url).pathname;
mkdirSync(dest, { recursive: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(dest, "appogado-demo.mp4")]);
console.log(`Demo video written to docs/demo/appogado-demo.mp4 (${readdirSync(VID).length} raw file).`);
await browser.close();
server.close();

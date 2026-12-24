import { chromium, webkit } from "playwright";

const RAW_URL = process.env.SHIPSITE_URL;
if (!RAW_URL) { console.error("SHIPSITE_URL not set"); process.exit(1); }
const URL = RAW_URL.endsWith("/") ? RAW_URL : RAW_URL + "/";
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";

const controls = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
let ok = true;
const fail = (name, detail) => { ok = false; controls.push({ name, ok: false, detail }); };

const HELLO = {
  hook: "Stop scrolling. Your recipe videos flop because of this one mistake.",
  demo: "Most people salt pasta water after it boils, but the pasta has already started absorbing plain water. Salt it the moment the water hits the pot so every strand seasons from the inside while it cooks. Give it a stir in the first thirty seconds so nothing sticks, and save half a cup of the salty water for the sauce.",
  cta: "Save this for tonight and follow for one kitchen fix every day.",
};

async function runCore(page, width, ctx) {
  const tag = ctx.tag;
  await page.goto(URL, { waitUntil: "networkidle" });
  // input the three parts
  await page.fill('[data-tool-input="hook"]', HELLO.hook);
  await page.fill('[data-tool-input="demo"]', HELLO.demo);
  await page.fill('[data-tool-input="cta"]', HELLO.cta);
  const out = page.locator('[data-tool-output]');
  await out.waitFor({ state: "visible" });
  const clock = await out.locator(".st-clock").innerText();
  const words = HELLO.hook + " " + HELLO.demo + " " + HELLO.cta;
  // expected: count words excluding [brackets]/(parens)
  const spoken = words.replace(/\[[^\]]*\]|\([^)]*\)/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const expected = Math.round((spoken / 150) * 60);
  const mm = Math.floor(expected / 60), ss = String(expected % 60).padStart(2, "0");
  const expClock = `${mm}:${ss}`;
  if (clock !== expClock) fail(tag + " total clock", `got ${clock}, expected ${expClock} for ${spoken} spoken words at 150 WPM`);
  else controls.push({ name: tag + " timing", ok: true, detail: `${spoken} spoken words -> ${clock}` });
  // gap verdict present
  const gap = await out.locator(".st-gap").innerText();
  if (!/Just right|over|add/i.test(gap)) fail(tag + " verdict", gap);
  // part bars for all three parts
  const parts = await out.locator(".st-part").count();
  if (parts !== 3) fail(tag + " part bars", `expected 3, got ${parts}`);
  // change target: 30s should change target note and gap
  await page.click('[data-target="30"]');
  const note = await out.locator(".st-total-note").innerText();
  if (!/30|:30|0:30/.test(note)) fail(tag + " target change", note);
  else controls.push({ name: tag + " target chip", ok: true, detail: note.trim() });
  // change pace to 120 wpm button
  await page.click('[data-wpm="120"]');
  const clock2 = await out.locator(".st-clock").innerText();
  const expected2 = Math.round((spoken / 120) * 60);
  const mm2 = Math.floor(expected2 / 60), ss2 = String(expected2 % 60).padStart(2, "0");
  if (clock2 !== `${mm2}:${ss2}`) fail(tag + " pace button", `got ${clock2}, expected ${mm2}:${ss2}`);
  else controls.push({ name: tag + " pace 120", ok: true, detail: clock2 });
  // custom WPM invalid (out of 30-400) shows hint, result flags it
  await page.fill('[data-tool-input="wpm"]', "999");
  const hint = await page.locator("#st-wpm-hint").innerText();
  if (!hint.trim()) fail(tag + " invalid wpm hint", "empty hint");
  else controls.push({ name: tag + " invalid wpm", ok: true, detail: hint.slice(0, 60) });
  await page.fill('[data-tool-input="wpm"]', "");
  // back to 30s target for the "Just right"-style state
  await page.click('[data-wpm="150"]');
  await page.click('[data-target="60"]');
  // sample loads, shows result, undo restores
  const before = await page.inputValue('[data-tool-input="hook"]');
  await page.click("[data-demo-sample]");
  const sampleHook = await page.inputValue('[data-tool-input="hook"]');
  if (!sampleHook.trim() || sampleHook === before) fail(tag + " sample load", sampleHook.slice(0, 40));
  const sampleClock = await out.locator(".st-clock").innerText();
  if (sampleClock !== "1:00") fail(tag + " sample clock", sampleClock);
  const undoBtn = page.locator(".st-actions button", { hasText: /Undo|撤销/i });
  if (await undoBtn.count()) {
    await undoBtn.click();
    const restored = await page.inputValue('[data-tool-input="hook"]');
    if (restored !== before) fail(tag + " undo", "restored text differs");
    else controls.push({ name: tag + " sample undo", ok: true, detail: "restored previous text" });
  }
  // clear all
  const clearBtn = page.locator(".st-actions button", { hasText: /Clear|清空/i });
  if (await clearBtn.count()) {
    await clearBtn.click();
    const empty = await page.inputValue('[data-tool-input="hook"]');
    if (empty !== "") fail(tag + " clear", "not cleared");
    else controls.push({ name: tag + " clear", ok: true, detail: "boxes emptied" });
  }
}

const browser = await chromium.launch();
try {
  // --- desktop Chromium, full flow + contact form + first-screen check ---
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Report Only")) consoleErrors.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (r) => { if (r.url().startsWith(URL)) failedRequests.push(r.url().slice(0, 200)); });
  page.on("response", (r) => { if (r.url().startsWith(URL) && r.status() >= 400) failedRequests.push(`${r.status()} ${r.url().slice(0, 200)}`); });

  await runCore(page, 1440, { tag: "desktop" });

  // first screen: inputs + primary region visible without scroll after a run
  await page.fill('[data-tool-input="hook"]', HELLO.hook);
  await page.fill('[data-tool-input="demo"]', HELLO.demo);
  await page.fill('[data-tool-input="cta"]', HELLO.cta);
  const boxes = await page.evaluate(() => {
    const ids = ['[data-tool-input="hook"]', '[data-tool-output]', '.st-actions'];
    return { vh: window.innerHeight, bottoms: ids.map((s) => { const el = document.querySelector(s); return el ? el.getBoundingClientRect().bottom : -1; }) };
  });
  if (boxes.bottoms.some((b) => b <= 0 || b > boxes.vh + 40)) fail("desktop first screen", `vh ${boxes.vh} bottoms ${JSON.stringify(boxes.bottoms)}`);
  else controls.push({ name: "desktop first screen", ok: true, detail: `result bottom ${Math.round(boxes.bottoms[1])}, actions ${Math.round(boxes.bottoms[2])}` });

  // contact form round trip
  await page.goto(URL + "contact/", { waitUntil: "networkidle" });
  await page.fill('[data-shipsite-contact] input[name="email"]', "verify-live@example.com");
  await page.fill('[data-shipsite-contact] textarea[name="message"]', "Automated verify-live contact check.");
  await page.click('[data-shipsite-contact] button[type="submit"]');
  const status = await page.locator('[data-shipsite-status]').innerText();
  if (!status.trim()) fail("contact status", "status line empty after submit");
  else controls.push({ name: "contact form", ok: true, detail: status.slice(0, 80) });

  // every internal page answers
  for (const p of ["privacy/", "terms/", "cookies/", ""]) {
    const res = await page.goto(URL + p, { waitUntil: "domcontentloaded" });
    if (res.status() !== 200) fail("page " + p, String(res.status()));
  }
  controls.push({ name: "pages 200", ok: true, detail: "privacy, terms, cookies, home" });
  await page.close();

  // --- phone (390x844, no WebGPU anyway, touch) core flow ---
  const ph = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  ph.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Report Only")) consoleErrors.push(m.text().slice(0, 200)); });
  ph.on("response", (r) => { if (r.url().startsWith(URL) && r.status() >= 400) failedRequests.push(`${r.status()} ${r.url().slice(0, 200)}`); });
  await runCore(ph, 390, { tag: "phone" });
  // overflow on every page
  for (const p of ["", "contact/", "privacy/", "terms/", "cookies/"]) {
    await ph.goto(URL + p, { waitUntil: "networkidle" });
    const w = await ph.evaluate(() => document.documentElement.scrollWidth);
    if (w > 390) overflow.push(`${p || "/"} scrollWidth ${w}`);
  }
  if (overflow.length === 0) controls.push({ name: "phone overflow", ok: true, detail: "no page wider than 390" });
  await ph.close();
} finally {
  await browser.close();
}

// --- WebKit pass (same core) ---
const wk = await webkit.launch();
try {
  const page = await wk.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Report Only")) consoleErrors.push(m.text().slice(0, 200)); });
  page.on("response", (r) => { if (r.url().startsWith(URL) && r.status() >= 400) failedRequests.push(`${r.status()} ${r.url().slice(0, 200)}`); });
  await runCore(page, 1440, { tag: "webkit" });
  await page.close();
} finally {
  await wk.close();
}

if (overflow.length) fail("phone overflow", overflow.join("; "));
if (consoleErrors.length) fail("console errors", consoleErrors.slice(0, 3).join(" | "));
if (failedRequests.length) fail("failed requests", failedRequests.slice(0, 3).join(" | "));

console.log("VERIFY_LIVE " + JSON.stringify({ controls, overflow, consoleErrors, failedRequests }));
process.exit(ok ? 0 : 1);

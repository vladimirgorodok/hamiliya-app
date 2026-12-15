// Проверка PWA: манифест, иконки, service worker, установка (для Chromium — «installable»).
import { chromium } from "playwright";

const URL = process.env.PWA_URL || "http://localhost:5199/";
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) => logs.push(`requestfailed: ${r.url()}`));

await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

const manifest = await page.evaluate(async () => {
  const res = await fetch("/manifest.webmanifest");
  return { status: res.status, json: await res.json() };
});

const swState = await page.evaluate(async () => {
  if (!("serviceWorker" in navigator)) return { supported: false };
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return { supported: true, registered: false };
  const active = reg.active ? reg.active.state : null;
  const cacheNames = await caches.keys();
  return {
    supported: true,
    registered: true,
    activeState: active,
    caches: cacheNames,
  };
});

const iconLinks = await page.evaluate(() =>
  [...document.querySelectorAll('link[rel="manifest"], link[rel="icon"]')].map(
    (l) => l.href,
  ),
);

// приложение отвечает в UI
await page.fill("#q", "кундалини");
await page.click(".input-row button[type=submit]");
const answer = await page.textContent(".answer");

// «installable»: манифест с иконками 192/512 + SW + standalone
const installable =
  manifest.json.display === "standalone" &&
  manifest.json.icons.some((i) => i.sizes === "192x192") &&
  manifest.json.icons.some((i) => i.sizes === "512x512") &&
  swState.registered === true &&
  swState.activeState === "activated";
if (!installable) process.exitCode = 1;
console.log("installable (manifest+sw):", installable);
console.log(
  JSON.stringify(
    {
      manifest: {
        name: manifest.json.name,
        icons: manifest.json.icons,
        display: manifest.json.display,
      },
      swState,
      iconLinks,
      answer,
    },
    null,
    2,
  ),
);
console.log(
  "console errors:",
  logs.filter(
    (l) =>
      l.startsWith("error") ||
      l.startsWith("pageerror") ||
      l.startsWith("requestfailed"),
  ),
);
await browser.close();

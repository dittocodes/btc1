import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(6000);

const metrics = () =>
  page.evaluate(() => ({
    scrollY: window.scrollY,
    lenis: !!window.__btcLenis,
    htmlClass: document.documentElement.className,
    headline: document.querySelector("#who-we-are h2")?.textContent?.trim() ?? null,
  }));

console.log("start", await metrics());

for (let i = 0; i < 15; i++) {
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(350);
  const m = await metrics();
  console.log(`wheel ${i + 1}`, m);
}

await browser.close();

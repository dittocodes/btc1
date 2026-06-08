import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(6000);

const metrics = () =>
  page.evaluate(() => ({
    scrollY: window.scrollY,
    lenis: !!window.__btcLenis,
    htmlClass: document.documentElement.className,
    headline: document.querySelector("#who-we-are h2")?.textContent?.trim(),
    activeDot: [...document.querySelectorAll("#who-we-are button[aria-label]")].findIndex(
      (b) => b.getAttribute("aria-current") === "true"
    ),
  }));

console.log("start", await metrics());

for (let i = 0; i < 12; i++) {
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(500);
  console.log(`wheel ${i + 1}`, await metrics());
}

await browser.close();

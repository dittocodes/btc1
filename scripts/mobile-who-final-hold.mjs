import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(4000);

const timelineTop = await page.evaluate(() => document.getElementById("timeline")?.offsetTop ?? 0);

const holdScrolls = [];
for (let y = timelineTop - 900; y <= timelineTop - 200; y += 40) {
  await page.evaluate((sy) => window.scrollTo(0, sy), y);
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const vh = innerHeight;
    const photos = [...document.querySelectorAll("#who-we-are img")].slice(0, 4).map((img) => {
      const r = img.getBoundingClientRect();
      return {
        inView: r.bottom > 0 && r.top < vh && r.height > 20,
        clipped: r.bottom > vh + 1,
        bottom: +r.bottom.toFixed(0),
      };
    });
    const tag = document.querySelector("#who-we-are p");
    const h2 = [...document.querySelectorAll("#who-we-are h2")].find(
      (h) => parseFloat(getComputedStyle(h).opacity) > 0.4
    );
    const panel = document.getElementById("who-we-are")?.parentElement;
    const scrim = document.querySelector(".z-\\[45\\]");
    const timelineWrap = document.querySelector("#timeline .sticky > div");
    return {
      scrollY: window.scrollY,
      headline: h2?.textContent?.trim(),
      tagline: tag && parseFloat(getComputedStyle(tag).opacity) > 0.4,
      photosInView: photos.filter((p) => p.inView).length,
      photosClipped: photos.filter((p) => p.clipped).length,
      panelOp: panel ? +parseFloat(getComputedStyle(panel).opacity).toFixed(2) : null,
      scrimOp: scrim ? +parseFloat(getComputedStyle(scrim).opacity).toFixed(2) : null,
      timelineOp: timelineWrap ? +parseFloat(getComputedStyle(timelineWrap).opacity).toFixed(2) : null,
      fullHold: h2?.textContent?.includes("united") && tag && parseFloat(getComputedStyle(tag).opacity) > 0.4 && photos.filter((p) => p.inView).length === 4,
    };
  });
  if (m.fullHold || m.panelOp < 1 || m.timelineOp > 0) holdScrolls.push(m);
}

console.log(JSON.stringify(holdScrolls, null, 2));
await browser.close();

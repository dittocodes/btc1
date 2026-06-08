import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(4000);

const timelineTop = await page.evaluate(() => document.getElementById("timeline")?.offsetTop ?? 0);
const overlaps = [];

for (let y = timelineTop - 650; y <= timelineTop + 120; y += 35) {
  await page.evaluate((sy) => window.scrollTo(0, sy), y);
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const eff = (el) => {
      if (!el) return null;
      let node = el;
      let op = 1;
      while (node) {
        const o = parseFloat(getComputedStyle(node).opacity);
        if (!Number.isNaN(o)) op *= o;
        node = node.parentElement;
      }
      const r = el.getBoundingClientRect();
      return {
        eff: +op.toFixed(2),
        vis: op > 0.12 && r.bottom > 0 && r.top < innerHeight && r.height > 4,
      };
    };
    const whoH = [...document.querySelectorAll("#who-we-are h2")].find(
      (h) => parseFloat(getComputedStyle(h).opacity) > 0.4
    );
    const whoT = document.querySelector("#who-we-are p");
    const year = [...document.querySelectorAll("#timeline .font-black")].find(
      (y) => y.textContent?.trim() === "1984"
    );
    const who = eff(whoH);
    const tag = eff(whoT);
    const y84 = eff(year);
    return {
      scrollY: window.scrollY,
      whoVis: who?.vis,
      tagVis: tag?.vis,
      y84Vis: y84?.vis,
      y84Eff: y84?.eff,
      whoEff: who?.eff,
      both: who?.vis && y84?.vis,
    };
  });
  if (m.both) overlaps.push(m);
  if (m.whoVis || m.y84Vis) console.log(m.scrollY, JSON.stringify(m));
}

console.log("OVERLAPS", overlaps.length);
await browser.close();

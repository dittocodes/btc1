import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(4000);

const bounds = await page.evaluate(() => {
  const about = document.getElementById("about");
  const scene = about?.closest(".relative");
  const timeline = document.getElementById("timeline");
  return {
    sceneTop: scene?.offsetTop ?? 0,
    sceneH: scene?.offsetHeight ?? 0,
    timelineTop: timeline?.offsetTop ?? 0,
  };
});

function overlapMetrics() {
  const whoHeadline = [...document.querySelectorAll("#who-we-are h2")].find(
    (h) => parseFloat(getComputedStyle(h).opacity) > 0.4
  );
  const whoTagline = document.querySelector("#who-we-are p.text-zinc-300");
  const year1984 = [...document.querySelectorAll("#timeline .font-black")].find(
    (y) => y.textContent?.trim() === "1984"
  );
  const tiTitle = [...document.querySelectorAll("#timeline h3")].find((h) =>
    h.textContent?.includes("Texas Instruments")
  );

  const whoPanel = document.getElementById("who-we-are")?.parentElement;
  const whoFixed = [...document.querySelectorAll("#who-we-are .fixed")];
  const whoAbsolute = [...document.querySelectorAll("#who-we-are .absolute")];

  const overlap = (a, b) => {
    if (!a || !b) return false;
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const oa = parseFloat(getComputedStyle(a).opacity);
    const ob = parseFloat(getComputedStyle(b).opacity);
    if (oa < 0.15 || ob < 0.15) return false;
    return !(ra.bottom < rb.top || ra.top > rb.bottom || ra.right < rb.left || ra.left > rb.right);
  };

  return {
    scrollY: window.scrollY,
    whoPanelOpacity: whoPanel ? parseFloat(getComputedStyle(whoPanel).opacity) : null,
    whoFixedCount: whoFixed.length,
    whoHeadline: whoHeadline
      ? {
          text: whoHeadline.textContent?.trim(),
          opacity: parseFloat(getComputedStyle(whoHeadline).opacity),
          top: whoHeadline.getBoundingClientRect().top,
        }
      : null,
    whoTagline: whoTagline
      ? {
          opacity: parseFloat(getComputedStyle(whoTagline).opacity),
          top: whoTagline.getBoundingClientRect().top,
        }
      : null,
    year1984: year1984
      ? {
          opacity: parseFloat(getComputedStyle(year1984).opacity),
          top: year1984.getBoundingClientRect().top,
        }
      : null,
    tiTitle: tiTitle
      ? {
          opacity: parseFloat(getComputedStyle(tiTitle).opacity),
          top: tiTitle.getBoundingClientRect().top,
        }
      : null,
    headlineOverlaps1984: overlap(whoHeadline, year1984),
    taglineOverlapsTi: overlap(whoTagline, tiTitle),
    whoAbsoluteLayers: whoAbsolute.length,
  };
}

const targets = [
  bounds.sceneTop + bounds.sceneH * 0.88,
  bounds.sceneTop + bounds.sceneH * 0.94,
  bounds.sceneTop + bounds.sceneH * 0.98,
  bounds.timelineTop + 20,
  bounds.timelineTop + 80,
];

const results = {};
for (const [i, y] of targets.entries()) {
  await page.evaluate((sy) => window.scrollTo(0, sy), y);
  await page.waitForTimeout(1000);
  results[`scroll-${i}`] = await page.evaluate(overlapMetrics);
}

console.log(JSON.stringify({ bounds, results }, null, 2));
await browser.close();

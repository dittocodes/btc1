import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(5000);

function metrics() {
  const el = document.getElementById("timeline");
  if (!el) return { found: false };
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const sticky = el.querySelector(".sticky");
  const flex = el.querySelector(".flex.h-full");
  const contentBlocks = [...el.querySelectorAll(".relative.z-10")];
  const years = [...el.querySelectorAll(".font-display.font-black")].map((y) => {
    const r = y.getBoundingClientRect();
    return {
      text: y.textContent?.trim(),
      left: r.left,
      top: r.top,
      inView: r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh,
    };
  });
  const firstBlock = contentBlocks[0]?.getBoundingClientRect();
  const progress = el.querySelector(".origin-left")?.getBoundingClientRect();
  return {
    scrollY: window.scrollY,
    sectionH: el.offsetHeight,
    sectionHvh: +(el.offsetHeight / vh).toFixed(2),
    stickyH: sticky?.getBoundingClientRect().height,
    flexX: flex?.getBoundingClientRect().x,
    flexTransform: flex ? getComputedStyle(flex).transform : null,
    contentTop: firstBlock?.top,
    contentBottom: firstBlock?.bottom,
    blankBelowPct: firstBlock
      ? +(((vh - firstBlock.bottom) / vh) * 100).toFixed(1)
      : null,
    yearsInView: years.filter((y) => y.inView).map((y) => y.text),
    progressWidth: progress?.width,
    imagesVisible: [...el.querySelectorAll("img")].filter((img) => {
      const r = img.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top < vh;
    }).length,
  };
}

const timelineTop = await page.evaluate(() => {
  const el = document.getElementById("timeline");
  return el?.offsetTop ?? 0;
});

const snapshots = [
  { label: "timeline-start", y: timelineTop + 50 },
  { label: "timeline-25pct", y: timelineTop + (await page.evaluate(() => document.getElementById("timeline")?.offsetHeight ?? 0)) * 0.25 },
  { label: "timeline-50pct", y: timelineTop + (await page.evaluate(() => document.getElementById("timeline")?.offsetHeight ?? 0)) * 0.5 },
  { label: "timeline-75pct", y: timelineTop + (await page.evaluate(() => document.getElementById("timeline")?.offsetHeight ?? 0)) * 0.75 },
];

const results = {};
for (const snap of snapshots) {
  await page.evaluate((y) => window.scrollTo(0, y), snap.y);
  await page.waitForTimeout(900);
  results[snap.label] = await page.evaluate(metrics);
}

console.log(JSON.stringify(results, null, 2));
await browser.close();

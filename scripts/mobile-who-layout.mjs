import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(4000);

const plan = await page.evaluate(() => {
  const about = document.getElementById("about");
  const sceneDiv = about?.closest(".relative");
  return {
    sceneTop: sceneDiv?.offsetTop ?? 0,
    sceneH: sceneDiv?.offsetHeight ?? 0,
  };
});

function metrics() {
  const vis = (el) => {
    if (!el) return null;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      opacity: +s.opacity,
      top: +r.top.toFixed(1),
      bottom: +r.bottom.toFixed(1),
      text: el.textContent?.trim().slice(0, 40),
      visible: +s.opacity > 0.4 && r.height > 5,
    };
  };
  const label = document.querySelector("#who-we-are span.uppercase");
  const active = [...document.querySelectorAll("#who-we-are h2")].find(
    (h) => +getComputedStyle(h).opacity > 0.4
  );
  const tagline = document.querySelector("#who-we-are p.text-zinc-300");
  const textWrap = document.querySelector("#who-we-are .z-\\[18\\]");
  const tw = textWrap?.getBoundingClientRect();
  return {
    scrollY: window.scrollY,
    textWrap: tw
      ? { top: +tw.top.toFixed(1), bottom: +tw.bottom.toFixed(1), height: +tw.height.toFixed(1) }
      : null,
    label: vis(label),
    activeHeadline: vis(active),
    tagline: vis(tagline),
    gapLabelToTagline:
      tagline && label
        ? +(tagline.getBoundingClientRect().top - label.getBoundingClientRect().bottom).toFixed(0)
        : null,
    gapLabelToHeadline:
      active && label
        ? +(active.getBoundingClientRect().top - label.getBoundingClientRect().bottom).toFixed(0)
        : null,
  };
}

const results = {};
for (const pct of [0.45, 0.55, 0.65, 0.72, 0.78, 0.85]) {
  const y = plan.sceneTop + plan.sceneH * pct;
  await page.evaluate((sy) => window.scrollTo(0, sy), y);
  await page.waitForTimeout(1200);
  results[`pct-${pct}`] = await page.evaluate(metrics);
}

console.log(JSON.stringify({ plan, results }, null, 2));
await browser.close();

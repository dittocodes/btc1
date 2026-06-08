import { chromium } from "playwright";
import { writeFileSync } from "fs";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:8080/", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(6500);

// Scroll into BTCWhoScene until Who We Are content is active
const scrollPlan = await page.evaluate(() => {
  const hero = document.querySelector("main > section, main > div");
  const about = document.getElementById("about");
  const who = document.getElementById("who-we-are");
  const scene = about?.closest(".relative") ?? who?.closest(".relative");
  const heroRect = hero?.getBoundingClientRect();
  const sceneRect = scene?.getBoundingClientRect();
  const heroH = heroRect?.height ?? window.innerHeight;
  const sceneH = scene?.offsetHeight ?? window.innerHeight * 2.6;
  return {
    heroH,
    sceneH,
    sceneTop: (scene?.offsetTop ?? heroH),
    targets: [
      heroH + sceneH * 0.38,
      heroH + sceneH * 0.48,
      heroH + sceneH * 0.58,
    ],
  };
});

const snapshots = [];

for (const [i, y] of scrollPlan.targets.entries()) {
  await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
  await page.waitForTimeout(1200);

  const metrics = await page.evaluate(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const whoRoot = document.getElementById("who-we-are");
    const headlines = [...document.querySelectorAll("#who-we-are h2")];
    const photos = [...document.querySelectorAll("#who-we-are .md\\:hidden img, #who-we-are .md\\:hidden .rounded-2xl")];
    const mobilePhotoWrap = document.querySelector("#who-we-are .md\\:hidden.absolute");
    const label = document.querySelector("#who-we-are span.uppercase");
    const tagline = document.querySelector("#who-we-are p.text-zinc-300");

    const visibleHeadline = headlines.find((h) => {
      const s = getComputedStyle(h);
      const r = h.getBoundingClientRect();
      return parseFloat(s.opacity) > 0.4 && r.width > 0 && r.height > 0;
    });

    const photoRects = [...document.querySelectorAll("#who-we-are .absolute.rounded-2xl")].map((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        opacity: parseFloat(s.opacity),
        width: r.width,
        height: r.height,
        left: r.left,
        right: r.right,
        top: r.top,
        inView: r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw,
        clipped: r.right > vw + 2 || r.left < -2,
      };
    });

    const whoPanel = whoRoot?.parentElement;
    const panelStyle = whoPanel ? getComputedStyle(whoPanel) : null;
    const contentBlock = document.querySelector("#who-we-are .relative.z-\\[2\\]");
    const contentOpacity = contentBlock
      ? parseFloat(getComputedStyle(contentBlock.querySelector("[style*='opacity']") ?? contentBlock).opacity)
      : null;

    const hl = visibleHeadline?.getBoundingClientRect();
    const hlStyle = visibleHeadline ? getComputedStyle(visibleHeadline) : null;

    return {
      scrollY: window.scrollY,
      whoFound: !!whoRoot,
      panelBg: panelStyle?.backgroundColor,
      panelOpacity: panelStyle ? parseFloat(panelStyle.opacity) : null,
      panelTransform: panelStyle?.transform,
      visibleHeadline: visibleHeadline?.textContent?.trim() ?? null,
      headlineFontSize: hlStyle?.fontSize ?? null,
      headlineOpacity: hlStyle ? parseFloat(hlStyle.opacity) : 0,
      headlineTop: hl?.top,
      headlineBottom: hl?.bottom,
      headlineClipped: hl ? hl.right > vw + 2 || hl.left < -2 : null,
      labelVisible: label ? parseFloat(getComputedStyle(label).opacity) > 0.5 : false,
      taglineVisible: tagline ? parseFloat(getComputedStyle(tagline).opacity) > 0.3 : false,
      photosInView: photoRects.filter((p) => p.inView && p.opacity > 0.2).length,
      photosTotal: photoRects.length,
      photosClipped: photoRects.filter((p) => p.clipped).length,
      photoDetails: photoRects,
      mobileWrapOpacity: mobilePhotoWrap ? parseFloat(getComputedStyle(mobilePhotoWrap).opacity) : null,
      isBlankBlack:
        (!visibleHeadline || parseFloat(hlStyle?.opacity ?? "0") < 0.2) &&
        photoRects.filter((p) => p.inView && p.opacity > 0.2).length === 0,
      verticalFillPct:
        hl && hl.top != null && hl.bottom != null
          ? ((hl.bottom - Math.max(0, hl.top)) / vh) * 100
          : null,
    };
  });

  snapshots.push({ targetScroll: y, metrics });
  await page.screenshot({ path: `mobile-who-test-${i}.png`, fullPage: false });
}

const best = snapshots.reduce((acc, snap) => {
  const score =
    (snap.metrics.visibleHeadline ? 3 : 0) +
    snap.metrics.photosInView +
    (snap.metrics.isBlankBlack ? -5 : 0) +
    snap.metrics.headlineOpacity;
  return score > acc.score ? { score, snap } : acc;
}, { score: -Infinity, snap: snapshots[0] });

writeFileSync(
  "mobile-who-metrics.json",
  JSON.stringify({ scrollPlan, snapshots, best: best.snap }, null, 2)
);

console.log("Best snapshot:", JSON.stringify(best.snap, null, 2));
console.log(
  "Settled scroll (last target):",
  JSON.stringify(snapshots[snapshots.length - 1]?.metrics, null, 2)
);
await browser.close();

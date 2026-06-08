import {
  LENIS_EASING,
  WHO_SNAP_ZONE_BUFFER,
  computeWhoHeadlineSnapYs,
} from "@/lib/landingScroll";

const SNAP_DURATION = 1.35;
const BOUNDARY_THRESHOLD = 24;
const TOUCH_SWIPE_THRESHOLD = 40;
const WHEEL_STEP_THRESHOLD = 8;

type LenisLike = {
  scroll: number;
  scrollTo: (
    target: number,
    options?: {
      duration?: number;
      easing?: (t: number) => number;
      onComplete?: (lenis: LenisLike) => void;
    }
  ) => void;
  start?: () => void;
};

export type WhoHeadlineSnapController = {
  attach: (lenis: LenisLike) => void;
  detach: () => void;
};

export function createWhoHeadlineSnapController(
  isMobile: boolean
): WhoHeadlineSnapController {
  let lenis: LenisLike | null = null;
  let isAnimating = false;
  let snapYs: number[] = [];
  let zoneStart = 0;
  let zoneEnd = 0;
  let touchStartY = 0;
  let resizeTimer = 0;
  let snapSafetyTimer = 0;

  function refreshSnapPoints() {
    const scene = document.querySelector(
      '[data-scroll-scene="btc-who"]'
    ) as HTMLElement | null;
    if (!scene || scene.offsetHeight < 100) return;

    const next = computeWhoHeadlineSnapYs(scene, isMobile);
    if (next.length === 0) return;

    snapYs = next;
    const vh = window.innerHeight;
    zoneStart = snapYs[0] - WHO_SNAP_ZONE_BUFFER.topVh * vh;
    zoneEnd = snapYs[snapYs.length - 1] + WHO_SNAP_ZONE_BUFFER.bottomVh * vh;
  }

  function ensureSnapPoints() {
    if (snapYs.length === 0) refreshSnapPoints();
  }

  function isInWhoSnapZone(scroll: number): boolean {
    return snapYs.length > 0 && scroll >= zoneStart && scroll <= zoneEnd;
  }

  function nearestIndex(scroll: number): number {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < snapYs.length; i++) {
      const dist = Math.abs(snapYs[i] - scroll);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  }

  function finishSnap() {
    window.clearTimeout(snapSafetyTimer);
    isAnimating = false;
    lenis?.start?.();
  }

  function stepSnap(direction: 1 | -1): boolean {
    if (!lenis || isAnimating || snapYs.length === 0) return false;

    const currentIndex = nearestIndex(lenis.scroll);
    const nextIndex = Math.min(
      snapYs.length - 1,
      Math.max(0, currentIndex + direction)
    );

    if (nextIndex === currentIndex) return false;

    isAnimating = true;
    snapSafetyTimer = window.setTimeout(
      finishSnap,
      SNAP_DURATION * 1000 + 600
    );

    lenis.scrollTo(snapYs[nextIndex], {
      duration: SNAP_DURATION,
      easing: LENIS_EASING,
      onComplete: () => {
        finishSnap();
      },
    });
    return true;
  }

  function canLeaveZone(direction: 1 | -1, scroll: number, index: number): boolean {
    if (direction === -1 && index === 0) {
      return scroll <= snapYs[0] + BOUNDARY_THRESHOLD;
    }
    if (direction === 1 && index === snapYs.length - 1) {
      return scroll >= snapYs[snapYs.length - 1] - BOUNDARY_THRESHOLD;
    }
    return false;
  }

  function tryStepFromDelta(deltaY: number): boolean {
    if (!lenis) return false;

    ensureSnapPoints();
    if (snapYs.length === 0) return false;
    if (isAnimating) return false;

    const scroll = lenis.scroll;
    if (!isInWhoSnapZone(scroll)) return false;
    if (Math.abs(deltaY) < WHEEL_STEP_THRESHOLD) return false;

    const direction: 1 | -1 = deltaY > 0 ? 1 : -1;
    const index = nearestIndex(scroll);

    if (canLeaveZone(direction, scroll, index)) return false;

    return stepSnap(direction);
  }

  function onWheel(e: WheelEvent) {
    if (!lenis) return;

    if (isAnimating && isInWhoSnapZone(lenis.scroll)) {
      e.preventDefault();
      return;
    }

    if (tryStepFromDelta(e.deltaY)) {
      e.preventDefault();
    }
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refreshSnapPoints, 150);
  }

  function onTouchStart(e: TouchEvent) {
    touchStartY = e.touches[0]?.clientY ?? 0;
  }

  function onTouchEnd(e: TouchEvent) {
    if (!lenis || isAnimating) return;
    const deltaY = touchStartY - (e.changedTouches[0]?.clientY ?? touchStartY);
    if (Math.abs(deltaY) < TOUCH_SWIPE_THRESHOLD) return;
    tryStepFromDelta(deltaY);
  }

  return {
    attach(l) {
      lenis = l;
      refreshSnapPoints();
      window.addEventListener("wheel", onWheel, { passive: false, capture: true });
      window.addEventListener("resize", onResize);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      requestAnimationFrame(() => {
        refreshSnapPoints();
        requestAnimationFrame(refreshSnapPoints);
      });
    },

    detach() {
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("resize", onResize);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(snapSafetyTimer);
      lenis = null;
      isAnimating = false;
      snapYs = [];
    },
  };
}

export function attachWhoHeadlineSnap(
  lenis: LenisLike,
  isMobile: boolean
): WhoHeadlineSnapController {
  const controller = createWhoHeadlineSnapController(isMobile);
  controller.attach(lenis);
  return controller;
}

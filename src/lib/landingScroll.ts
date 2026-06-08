/** Shared scroll choreography for the landing page cinematic sections */

export const BTC_WHO_DESKTOP = {
  TRANSITION_SCROLL_VH: 72,
  WHO_ROTATE_SCROLL_VH: 360,
  WHO_LAST_HOLD_VH: 100,
  HANDOFF_BUFFER_VH: 65,
  TRANSITION_END: 0.3,
} as const;

export const BTC_WHO_MOBILE = {
  TRANSITION_SCROLL_VH: 64,
  WHO_ROTATE_SCROLL_VH: 210,
  WHO_LAST_HOLD_VH: 85,
  HANDOFF_BUFFER_VH: 50,
  TRANSITION_END: 0.28,
} as const;

export const TIMELINE_VH_PER_EVENT = {
  mobile: 100,
  desktop: 115,
} as const;

/** whoProgress centers for each Who We Are headline snap stop */
export const WHO_HEADLINE_WHO_PROGRESS_CENTERS = {
  desktop: [0.12, 0.35, 0.55, 0.75, 0.92] as const,
  mobile: [0.13, 0.3, 0.48, 0.66, 0.88] as const,
};

export const WHO_HEADLINE_PLATEAU_HALF_WIDTH = {
  desktop: 0.08,
  mobile: 0.07,
} as const;

export const WHO_SNAP_ZONE_BUFFER = {
  topVh: 0.08,
  bottomVh: 0.12,
} as const;

type LenisCtorOptions = {
  duration?: number;
  easing?: (t: number) => number;
  orientation?: "vertical" | "horizontal";
  gestureOrientation?: "vertical" | "horizontal" | "both";
  smoothWheel?: boolean;
  syncTouch?: boolean;
  syncTouchLerp?: number;
  touchMultiplier?: number;
  wheelMultiplier?: number;
  lerp?: number;
};

export function whoProgressToSlideIndex(whoP: number, isMobile: boolean): number {
  if (isMobile) {
    return Math.min(
      WHO_HEADLINE_WHO_PROGRESS_CENTERS.mobile.length - 1,
      Math.max(0, Math.floor(whoP * 5 + 0.06))
    );
  }
  const centers = WHO_HEADLINE_WHO_PROGRESS_CENTERS.desktop;
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < centers.length; i++) {
    const dist = Math.abs(whoP - centers[i]);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

export const LENIS_EASING = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

function getBtcWhoCfg(isMobile: boolean) {
  return isMobile ? BTC_WHO_MOBILE : BTC_WHO_DESKTOP;
}

export function getWhoRotateEnd(isMobile: boolean): number {
  const cfg = getBtcWhoCfg(isMobile);
  const remainder =
    cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH + cfg.HANDOFF_BUFFER_VH;
  return (
    cfg.TRANSITION_END +
    (1 - cfg.TRANSITION_END) * (cfg.WHO_ROTATE_SCROLL_VH / remainder)
  );
}

export function whoProgressToSceneProgress(whoP: number, isMobile: boolean): number {
  const cfg = getBtcWhoCfg(isMobile);
  const rotateEnd = getWhoRotateEnd(isMobile);
  return cfg.TRANSITION_END + whoP * (rotateEnd - cfg.TRANSITION_END);
}

export function computeWhoHeadlineSnapYs(
  sceneEl: HTMLElement,
  isMobile: boolean
): number[] {
  const centers = isMobile
    ? WHO_HEADLINE_WHO_PROGRESS_CENTERS.mobile
    : WHO_HEADLINE_WHO_PROGRESS_CENTERS.desktop;
  const sceneTop = sceneEl.offsetTop;
  const scrollable = Math.max(0, sceneEl.offsetHeight - window.innerHeight);
  return centers.map((whoP) => {
    const progress = whoProgressToSceneProgress(whoP, isMobile);
    return sceneTop + progress * scrollable;
  });
}

export function buildWhoTextIndexKeyframes(isMobile: boolean): {
  input: number[];
  output: number[];
} {
  const centers = isMobile
    ? WHO_HEADLINE_WHO_PROGRESS_CENTERS.mobile
    : WHO_HEADLINE_WHO_PROGRESS_CENTERS.desktop;
  const half = isMobile
    ? WHO_HEADLINE_PLATEAU_HALF_WIDTH.mobile
    : WHO_HEADLINE_PLATEAU_HALF_WIDTH.desktop;
  const input: number[] = [0];
  const output: number[] = [0];

  for (let i = 0; i < centers.length; i++) {
    const start = Math.max(0, centers[i] - half);
    const end = Math.min(1, centers[i] + half);
    if (input[input.length - 1] < start) {
      input.push(start);
      output.push(i > 0 ? i - 1 : 0);
    }
    input.push(start, end);
    output.push(i, i);
  }

  if (input[input.length - 1] < 1) {
    input.push(1);
    output.push(centers.length - 1);
  }

  return { input, output };
}

export function getBtcHoldOffsetVh(isMobile: boolean): number {
  const cfg = isMobile ? BTC_WHO_MOBILE : BTC_WHO_DESKTOP;
  const remainder =
    cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH + cfg.HANDOFF_BUFFER_VH;
  const scrollable = cfg.TRANSITION_SCROLL_VH + remainder - 100;
  return 0.028 * Math.max(0, scrollable);
}

export function getWhoStartOffsetVh(isMobile: boolean): number {
  const cfg = isMobile ? BTC_WHO_MOBILE : BTC_WHO_DESKTOP;
  const remainder =
    cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH + cfg.HANDOFF_BUFFER_VH;
  const scrollable = cfg.TRANSITION_SCROLL_VH + remainder - 100;
  return 0.62 * cfg.TRANSITION_END * Math.max(0, scrollable);
}

export function createLandingLenisOptions(isMobile: boolean): LenisCtorOptions {
  return {
    duration: 1.2,
    easing: LENIS_EASING as (t: number) => number,
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1,
    lerp: 0.1,
    ...(isMobile ? { syncTouch: true, syncTouchLerp: 0.1 } : {}),
  };
}

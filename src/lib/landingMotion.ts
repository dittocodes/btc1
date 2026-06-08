import { useTransform, type MotionValue } from "framer-motion";

/** WAAPI opacity/scale must stay in [0, 1] — clamp scroll-driven motion values */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Framer `clamp:true` only clamps input progress, not mapped output — always wrap opacity */
export function useClamp01(source: MotionValue<number>): MotionValue<number> {
  return useTransform(source, clamp01);
}

export function entranceY(isMobile: boolean): number {
  return isMobile ? 16 : 40;
}

export function staggerDelay(isMobile: boolean): number {
  return isMobile ? 0.04 : 0.08;
}

export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

export const HERO_VIDEO =
  "/Ditto_mohan_Wide_anime_establishing_shot_locked_camera_eye_level_looking.mp4";

export const MIN_INTRO_MS = 3400;
export const MAX_BOOT_MS = 10000;
export const MOUNT_THRESHOLD = 0.65;

const BTC_IDENTITY_IMAGES = [
  "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=1200&h=1200&fit=crop&q=85",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=1200&fit=crop&q=85",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=1200&fit=crop&q=85",
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=2400&h=400&fit=crop&q=85",
];

const WHO_PHOTOS = [
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=500&fit=crop",
  "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=500&fit=crop",
];

const TIMELINE_IMAGES = [
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop",
];

export const CRITICAL_IMAGES = [...BTC_IDENTITY_IMAGES, ...WHO_PHOTOS, ...TIMELINE_IMAGES];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

function preloadVideo(src: string): Promise<void> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const done = () => {
      video.removeEventListener("canplaythrough", done);
      video.removeEventListener("loadeddata", done);
      video.removeEventListener("error", done);
      resolve();
    };
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    video.addEventListener("canplaythrough", done);
    video.addEventListener("loadeddata", done);
    video.addEventListener("error", done);
    video.src = src;
    video.load();
    window.setTimeout(done, 8000);
  });
}

function preloadFonts(): Promise<void> {
  if (!document.fonts?.ready) return Promise.resolve();
  return document.fonts.ready.then(() => undefined).catch(() => undefined);
}

function prefetchAppChunks(): Promise<void> {
  return Promise.allSettled([
    import("../pages/app/Dashboard.tsx"),
    import("../pages/Login.tsx"),
    import("../layouts/AppShell.tsx"),
  ]).then(() => undefined);
}

function preloadLenis(): Promise<void> {
  return import("lenis").then(() => undefined).catch(() => undefined);
}

type PreloadTask = { name: string; weight: number; run: () => Promise<void> };

const PRELOAD_TASKS: PreloadTask[] = [
  { name: "video", weight: 3, run: () => preloadVideo(HERO_VIDEO) },
  { name: "fonts", weight: 1, run: preloadFonts },
  { name: "lenis", weight: 1, run: preloadLenis },
  { name: "chunks", weight: 2, run: prefetchAppChunks },
  ...CRITICAL_IMAGES.map((src, i) => ({
    name: `image-${i}`,
    weight: 1,
    run: () => preloadImage(src),
  })),
];

export type LandingBootProgress = {
  progress: number;
  mountThresholdMet: boolean;
  preloadReady: boolean;
};

export async function runLandingPreload(
  onProgress?: (state: LandingBootProgress) => void,
): Promise<LandingBootProgress> {
  const totalWeight = PRELOAD_TASKS.reduce((sum, t) => sum + t.weight, 0);
  let completedWeight = 0;

  const emit = (preloadReady: boolean) => {
    const progress = Math.min(1, completedWeight / totalWeight);
    const state: LandingBootProgress = {
      progress,
      mountThresholdMet: progress >= MOUNT_THRESHOLD,
      preloadReady,
    };
    onProgress?.(state);
    return state;
  };

  emit(false);

  await Promise.allSettled(
    PRELOAD_TASKS.map(async (task) => {
      await task.run();
      completedWeight += task.weight;
      emit(false);
    }),
  );

  return emit(true);
}

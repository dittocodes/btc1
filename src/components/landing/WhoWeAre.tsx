import { useRef, useState, useEffect, useMemo } from "react";
import type { MotionValue } from "framer-motion";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  buildWhoTextIndexKeyframes,
  computeWhoHeadlineSnapYs,
  whoProgressToSlideIndex,
} from "@/lib/landingScroll";
import { clamp01, useClamp01 } from "@/lib/landingMotion";
import { useLandingBootState } from "@/contexts/LandingBootContext";

/** Clearance below fixed navbar (matches Navbar h-14 / 56px) */
const NAV_SAFE_TOP = "3.5rem";

const SWIPE_THRESHOLD_PX = 40;
const SLIDE_EASE = [0.25, 0.4, 0.25, 1] as const;

const COMMUNITY_PHOTOS = [
  { src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=500&fit=crop", x: "8%", y: "10%", w: 180, h: 220, rotate: -8 },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop", x: "25%", y: "8%", w: 150, h: 190, rotate: 5 },
  { src: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=500&fit=crop", x: "62%", y: "8%", w: 160, h: 210, rotate: -4 },
  { src: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=500&fit=crop", x: "78%", y: "12%", w: 170, h: 200, rotate: 7 },
  { src: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=500&fit=crop", x: "5%", y: "55%", w: 155, h: 195, rotate: 6 },
  { src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=500&fit=crop", x: "80%", y: "50%", w: 165, h: 210, rotate: -6 },
  { src: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=500&fit=crop", x: "20%", y: "68%", w: 145, h: 185, rotate: 4 },
  { src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=500&fit=crop", x: "68%", y: "65%", w: 155, h: 200, rotate: -5 },
];

const MOBILE_PHOTO_LAYOUT = [
  { left: "2%", top: "6vh", w: 100, h: 122 },
  { left: "56%", top: "5vh", w: 92, h: 114 },
  { left: "2%", bottom: "11vh", w: 96, h: 118 },
  { left: "56%", bottom: "10vh", w: 100, h: 120 },
];

const ROTATING_TEXTS = [
  "Not just more developers.",
  "Not just more startups.",
  "Not just more investors.",
  "The entire tech ecosystem.",
  "Bengaluru, united.",
];

function mobileEmbeddedReveal(trans: number): number {
  if (trans < 0.46) return 0;
  if (trans >= 0.62) return 1;
  return clamp01((trans - 0.46) / 0.16);
}

type WhoWeAreProps = {
  sceneProgress?: MotionValue<number>;
  sceneScrollProgress?: MotionValue<number>;
  transitionProgress?: MotionValue<number>;
  embedded?: boolean;
};

function WhoWeAreContent({
  contentOpacity,
  photosOpacity,
  photoY,
  displayIdx,
  showContent,
  isMobile,
  embedded,
  mobileSlideDeck,
  onSlideChange,
  reduceMotion,
}: {
  contentOpacity: MotionValue<number>;
  photosOpacity: MotionValue<number>;
  photoY: MotionValue<string>;
  displayIdx: number;
  showContent: boolean;
  isMobile: boolean;
  embedded: boolean;
  mobileSlideDeck?: boolean;
  onSlideChange?: (index: number) => void;
  reduceMotion?: boolean;
}) {
  const { paused: bootPaused } = useLandingBootState();
  const pinMobile = isMobile && embedded;
  const slideDuration = reduceMotion ? 0 : 0.45;
  const bobActive = !bootPaused;

  return (
    <div
      className={`relative w-full overflow-x-hidden ${
        isMobile
          ? pinMobile
            ? "h-full overflow-hidden px-4"
            : "overflow-visible px-4"
          : "flex h-full max-md:overflow-hidden items-center justify-center px-4 pb-28 pt-20"
      }`}
      style={isMobile && !pinMobile ? { height: "calc(100dvh - 4rem)" } : undefined}
    >
      <div
        className="absolute inset-x-0 bottom-0 opacity-5"
        style={{
          top: NAV_SAFE_TOP,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <motion.div
        className={`z-[17] md:hidden ${
          pinMobile
            ? "pointer-events-none absolute inset-0"
            : isMobile
              ? "pointer-events-none fixed inset-0"
              : "absolute inset-x-0 bottom-0"
        }`}
        style={{
          top: pinMobile || isMobile ? 0 : NAV_SAFE_TOP,
          y: pinMobile || isMobile ? 0 : photoY,
          opacity: photosOpacity,
        }}
      >
        {COMMUNITY_PHOTOS.slice(0, 4).map((photo, i) => (
          <motion.div
            key={`m-${i}`}
            className="absolute overflow-hidden rounded-2xl"
            style={{
              left: MOBILE_PHOTO_LAYOUT[i].left,
              top: MOBILE_PHOTO_LAYOUT[i].top,
              bottom: MOBILE_PHOTO_LAYOUT[i].bottom,
              width: MOBILE_PHOTO_LAYOUT[i].w,
              height: MOBILE_PHOTO_LAYOUT[i].h,
              rotate: photo.rotate,
            }}
            initial={false}
            animate={
              bobActive && (embedded || showContent) && !pinMobile
                ? {
                    y: [0, -6 + (i % 2) * 4, 0],
                    rotate: [photo.rotate, photo.rotate + 2, photo.rotate],
                  }
                : { y: 0, rotate: photo.rotate }
            }
            transition={
              pinMobile || !bobActive
                ? { duration: 0 }
                : {
                    y: { duration: 6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                    rotate: { duration: 6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                  }
            }
          >
            <img
              src={photo.src}
              alt=""
              className="h-full w-full object-cover opacity-70 grayscale"
              loading="lazy"
            />
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="absolute inset-x-0 bottom-0 z-[1] hidden md:block"
        style={{ top: NAV_SAFE_TOP, y: photoY, opacity: photosOpacity }}
      >
        {COMMUNITY_PHOTOS.map((photo, i) => (
          <motion.div
            key={i}
            className="absolute overflow-hidden rounded-2xl"
            style={{
              left: photo.x,
              top: photo.y,
              width: photo.w,
              height: photo.h,
              rotate: photo.rotate,
            }}
            initial={false}
            animate={
              bobActive && (embedded || showContent)
                ? {
                    y: [0, -10 + (i % 3) * 5, 0],
                    rotate: [photo.rotate, photo.rotate + 2, photo.rotate],
                  }
                : { y: 0, rotate: photo.rotate }
            }
            transition={
              bobActive
                ? {
                    y: { duration: 6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                    rotate: { duration: 6 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                  }
                : { duration: 0 }
            }
          >
            <img
              src={photo.src}
              alt=""
              className="h-full w-full object-cover opacity-70 grayscale transition-all duration-700 hover:opacity-100 hover:grayscale-0"
              loading="lazy"
            />
          </motion.div>
        ))}
      </motion.div>

      <div
        className={
          pinMobile
            ? "absolute inset-0 z-[18] flex items-center justify-center px-6"
            : isMobile
              ? "pointer-events-none fixed inset-0 z-[18] flex items-center justify-center px-6"
              : "relative z-[2] w-full"
        }
      >
        <motion.div
          className={`mx-auto w-full text-center ${
            isMobile ? "flex max-w-[88vw] flex-col items-center gap-3" : "max-w-5xl px-4 md:px-6"
          }`}
          style={{ opacity: contentOpacity }}
        >
          <div className={`flex items-center justify-center gap-3 ${isMobile ? "" : "mb-8"}`}>
            <div className="h-px w-8 bg-violet-400" />
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-400 md:text-sm md:tracking-widest">
              Who we are
            </span>
            <div className="h-px w-8 bg-violet-400" />
          </div>

          {isMobile && mobileSlideDeck ? (
            <div
              className="relative w-full"
              style={{ minHeight: "clamp(72px, 18vw, 120px)" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2
                  key={displayIdx}
                  className="font-display font-black leading-[1.1] text-white"
                  style={{
                    fontSize: "clamp(28px, 7.5vw, 38px)",
                    maxWidth: "88vw",
                  }}
                  initial={reduceMotion ? false : { opacity: 0, x: 24 }}
                  animate={{
                    opacity: showContent ? 1 : 0,
                    x: 0,
                  }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
                  transition={{ duration: slideDuration, ease: SLIDE_EASE }}
                >
                  {ROTATING_TEXTS[displayIdx]}
                </motion.h2>
              </AnimatePresence>
            </div>
          ) : isMobile ? (
            <motion.h2
              key={ROTATING_TEXTS[displayIdx]}
              className="font-display font-black leading-[1.1] text-white"
              style={{
                fontSize: "clamp(28px, 7.5vw, 38px)",
                maxWidth: "88vw",
              }}
              initial={false}
              animate={{
                opacity: embedded || showContent ? 1 : 0,
                y: embedded || showContent ? 0 : 10,
              }}
              transition={{ duration: 0.75, ease: SLIDE_EASE }}
            >
              {ROTATING_TEXTS[displayIdx]}
            </motion.h2>
          ) : (
            <div
              className="relative mx-auto w-full"
              style={{ minHeight: "clamp(160px, 24vw, 320px)" }}
            >
              {ROTATING_TEXTS.map((text, i) => (
                <motion.h2
                  key={text}
                  className="absolute inset-x-0 top-1/2 mx-auto flex -translate-y-1/2 items-center justify-center px-2 text-center font-display text-[clamp(28px,5.5vw,80px)] font-black leading-[1.05] text-white"
                  style={{
                    fontSize: "clamp(28px,7.5vw,44px)",
                    maxWidth: "20rem",
                    paddingInline: "1.5rem",
                  }}
                  initial={false}
                  animate={{
                    opacity: (embedded || showContent) && displayIdx === i ? 1 : 0,
                    y: (embedded || showContent) && displayIdx === i ? 0 : displayIdx > i ? -30 : 40,
                  }}
                  transition={{ duration: 1.05, ease: SLIDE_EASE }}
                >
                  {text}
                </motion.h2>
              ))}
            </div>
          )}

          {(!isMobile ||
            (mobileSlideDeck && displayIdx === ROTATING_TEXTS.length - 1) ||
            (!mobileSlideDeck && (embedded || (showContent && displayIdx === ROTATING_TEXTS.length - 1)))) && (
            <motion.p
              className={`mx-auto max-w-xs text-center leading-relaxed text-zinc-300 md:max-w-2xl md:text-left md:text-lg md:text-xl ${
                isMobile ? "text-sm" : "mt-8 px-4 md:mt-8 md:px-0"
              }`}
              initial={false}
              animate={{
                opacity:
                  mobileSlideDeck
                    ? displayIdx === ROTATING_TEXTS.length - 1 && showContent
                      ? 1
                      : 0
                    : (embedded || showContent) && displayIdx === ROTATING_TEXTS.length - 1
                      ? 1
                      : 0,
              }}
              transition={{ duration: 0.5 }}
            >
              12,000+ founders, engineers, investors, designers, mentors, and students. One platform.
              One city. One mission.
            </motion.p>
          )}
        </motion.div>
      </div>

      {mobileSlideDeck && (
        <div className="absolute bottom-8 right-5 top-16 z-[30] flex items-center md:hidden">
          <div className="flex flex-col gap-2">
            {ROTATING_TEXTS.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show headline ${i + 1} of ${ROTATING_TEXTS.length}`}
                aria-current={displayIdx === i ? "true" : undefined}
                onClick={() => onSlideChange?.(i)}
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  displayIdx === i ? "scale-125 bg-violet-400" : "bg-white/25"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="absolute bottom-0 right-6 top-16 z-[3] hidden items-center md:flex">
        <div className="flex flex-col gap-2">
          {ROTATING_TEXTS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                (embedded || showContent) && displayIdx === i
                  ? "scale-125 bg-violet-400"
                  : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function WhoWeAre({
  sceneProgress,
  sceneScrollProgress,
  transitionProgress,
  embedded = false,
}: WhoWeAreProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const isMobile = useIsMobile();
  const mobileSlideDeck = embedded && isMobile;

  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const whoP = sceneProgress ?? sectionProgress;

  const embeddedReveal = (trans: number, who: number) => {
    const reveal =
      trans < 0.46 ? 0 : trans >= 0.62 ? 1 : (trans - 0.46) / 0.16;
    if (trans < 0.9) return clamp01(reveal);
    return clamp01(who > 0.9 ? 0 : 1);
  };

  const contentOpacity = useClamp01(
    useTransform(
      embedded && transitionProgress ? [transitionProgress, whoP] : whoP,
      (latest) => {
        if (embedded && isMobile && transitionProgress) {
          const trans = Array.isArray(latest) ? latest[0] : 0;
          return mobileEmbeddedReveal(Number(trans));
        }
        if (embedded && transitionProgress) {
          const trans = Array.isArray(latest) ? latest[0] : 0;
          const who = Array.isArray(latest) ? latest[1] : 0;
          return embeddedReveal(trans, who);
        }
        if (embedded) {
          const who = Array.isArray(latest) ? latest[0] : latest;
          return clamp01(who < 0.04 ? 0 : who > 0.92 ? 0 : 1);
        }
        const who = Array.isArray(latest) ? latest[0] : latest;
        if (isMobile) {
          return clamp01(who < 0.1 ? 0 : who > 0.95 ? 0 : 1);
        }
        return clamp01(who < 0.05 ? 0 : who > 0.95 ? 0 : 1);
      }
    )
  );

  const photosOpacity = useClamp01(
    useTransform(
      embedded && transitionProgress ? [transitionProgress, whoP] : whoP,
      (latest) => {
        if (embedded && isMobile && transitionProgress) {
          const trans = Array.isArray(latest) ? latest[0] : 0;
          return mobileEmbeddedReveal(Number(trans));
        }
        if (embedded && transitionProgress) {
          const trans = Array.isArray(latest) ? latest[0] : 0;
          const who = Array.isArray(latest) ? latest[1] : 0;
          const reveal =
            trans < 0.46 ? 0 : trans >= 0.62 ? 1 : (trans - 0.46) / 0.16;
          const dim = trans >= 0.9 && who > 0.55 ? 0.55 : 1;
          return clamp01(reveal * dim);
        }
        if (embedded) {
          const who = Array.isArray(latest) ? latest[0] : latest;
          return clamp01(who < 0.04 ? 0 : who > 0.55 ? 0.55 : 1);
        }
        const who = Array.isArray(latest) ? latest[0] : latest;
        return clamp01(who < 0.05 ? 0 : 1);
      }
    )
  );

  const whoTextKeyframes = useMemo(
    () => buildWhoTextIndexKeyframes(isMobile),
    [isMobile]
  );
  const textIndex = useTransform(
    whoP,
    whoTextKeyframes.input,
    whoTextKeyframes.output
  );
  const photoY = useTransform(
    whoP,
    [0, 1],
    embedded ? ["-1.5%", "1.5%"] : ["-5%", "5%"]
  );

  const [textIdx, setTextIdx] = useState(0);
  const [activeSlide, setActiveSlide] = useState(0);
  const [showContent, setShowContent] = useState(embedded);

  useEffect(() => {
    if (mobileSlideDeck) return;
    const updateTextIdx = (v: number) => {
      const next = Math.min(
        ROTATING_TEXTS.length - 1,
        Math.max(0, Math.floor(v + 0.001))
      );
      setTextIdx((prev) => (prev === next ? prev : next));
    };
    updateTextIdx(textIndex.get());
    return textIndex.on("change", updateTextIdx);
  }, [textIndex, mobileSlideDeck]);

  useEffect(() => {
    if (!mobileSlideDeck) return;
    const updateSlide = (v: number) => {
      const next = whoProgressToSlideIndex(v, true);
      setActiveSlide((prev) => (prev === next ? prev : next));
    };
    updateSlide(whoP.get());
    return whoP.on("change", updateSlide);
  }, [whoP, mobileSlideDeck]);

  useEffect(() => {
    if (embedded) return;
    const updateShowContent = (v: number) => {
      const next = isMobile ? v > 0 : v > 0.02;
      setShowContent((prev) => (prev === next ? prev : next));
    };
    updateShowContent(whoP.get());
    return whoP.on("change", updateShowContent);
  }, [whoP, embedded, isMobile]);

  const effectiveShowContent = embedded || showContent;
  const displayIdx = mobileSlideDeck ? activeSlide : textIdx;

  const goToSlide = (index: number) => {
    const next = Math.min(ROTATING_TEXTS.length - 1, Math.max(0, index));
    setActiveSlide(next);
    const scene = document.querySelector(
      '[data-scroll-scene="btc-who"]'
    ) as HTMLElement | null;
    const lenis = window.__btcLenis;
    if (!scene || !lenis) return;
    const snapYs = computeWhoHeadlineSnapYs(scene, true);
    const target = snapYs[next];
    if (target != null) {
      lenis.scrollTo(target, { duration: 0.65 });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0]?.clientX ?? 0,
      y: e.touches[0]?.clientY ?? 0,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!mobileSlideDeck) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartRef.current.x;
    const endY = e.changedTouches[0]?.clientY ?? touchStartRef.current.y;
    const deltaX = endX - touchStartRef.current.x;
    const deltaY = endY - touchStartRef.current.y;

    if (
      Math.abs(deltaX) > Math.abs(deltaY) &&
      Math.abs(deltaX) > SWIPE_THRESHOLD_PX
    ) {
      if (deltaX < 0) goToSlide(activeSlide + 1);
      else goToSlide(activeSlide - 1);
    }
  };

  const inner = (
    <WhoWeAreContent
      contentOpacity={contentOpacity}
      photosOpacity={photosOpacity}
      photoY={photoY}
      displayIdx={displayIdx}
      showContent={effectiveShowContent}
      isMobile={isMobile}
      embedded={embedded}
      mobileSlideDeck={mobileSlideDeck}
      onSlideChange={goToSlide}
      reduceMotion={reduceMotion}
    />
  );

  if (embedded) {
    return (
      <div
        ref={sectionRef}
        id="who-we-are"
        className={`relative z-[20] h-full w-full ${isMobile ? "overflow-hidden" : "max-md:overflow-hidden"}`}
        style={{ height: "100%", touchAction: "pan-y" }}
        onTouchStart={mobileSlideDeck ? handleTouchStart : undefined}
        onTouchEnd={mobileSlideDeck ? handleTouchEnd : undefined}
      >
        {inner}
      </div>
    );
  }

  return (
    <section
      id="who-we-are"
      ref={sectionRef}
      className="relative"
      style={{ background: "#111111", minHeight: isMobile ? "250vh" : "200vh" }}
    >
      <div
        className={`sticky top-0 flex h-screen items-center justify-center ${
          isMobile ? "overflow-visible" : "overflow-hidden"
        }`}
      >
        {inner}
      </div>
    </section>
  );
}

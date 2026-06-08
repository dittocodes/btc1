import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { BTCIdentity } from "@/components/landing/BTCIdentity";
import { WhoWeAre } from "@/components/landing/WhoWeAre";
import { useIsMobile } from "@/hooks/useIsMobile";
import { BTC_WHO_DESKTOP, BTC_WHO_MOBILE } from "@/lib/landingScroll";
import { clamp01, useClamp01 } from "@/lib/landingMotion";

export function BTCWhoScene() {
  const isMobile = useIsMobile();
  const sceneRef = useRef<HTMLDivElement>(null);

  const cfg = isMobile ? BTC_WHO_MOBILE : BTC_WHO_DESKTOP;
  const WHO_REMAINDER_VH =
    cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH + cfg.HANDOFF_BUFFER_VH;
  const ROTATE_END =
    cfg.TRANSITION_END +
    (1 - cfg.TRANSITION_END) * (cfg.WHO_ROTATE_SCROLL_VH / WHO_REMAINDER_VH);
  const HOLD_END =
    cfg.TRANSITION_END +
    (1 - cfg.TRANSITION_END) *
      ((cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH) / WHO_REMAINDER_VH);

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end start"],
  });

  const enterProgress = useTransform(scrollYProgress, [0, 0.028], [0.72, 1], {
    clamp: true,
  });

  const transitionProgress = useTransform(
    scrollYProgress,
    [0, cfg.TRANSITION_END],
    [0, 1],
    { clamp: true }
  );
  const whoProgress = useTransform(
    scrollYProgress,
    [cfg.TRANSITION_END, ROTATE_END],
    [0, 1],
    { clamp: true }
  );

  const whiteBgOpacity = useClamp01(
    useTransform(transitionProgress, [0, 0.48, 0.58, 1], [1, 1, 0, 0], { clamp: true })
  );
  const btcTextBackdropOpacity = useClamp01(
    useTransform(transitionProgress, [0, 0.38, 0.54, 1], [1, 1, 0, 0], { clamp: true })
  );
  const whoPanelY = useTransform(transitionProgress, [0, 1], ["0%", "0%"], { clamp: true });
  const whoExitOpacity = useClamp01(
    useTransform(
      scrollYProgress,
      isMobile
        ? [0, HOLD_END, HOLD_END + 0.06, 1]
        : [0, HOLD_END - 0.01, HOLD_END + 0.08, 1],
      [1, 1, 0, 0],
      { clamp: true }
    )
  );
  const whoPanelReveal = useClamp01(
    useTransform(transitionProgress, [0, 0.46, 0.62, 1], [0, 0, 1, 1], { clamp: true })
  );
  const whoPanelOpacity = useClamp01(
    useTransform([whoPanelReveal, whoExitOpacity], ([reveal, exit]) =>
      clamp01((Number(reveal) || 0) * (Number(exit) || 0))
    )
  );
  const whoExitY = useTransform(
    scrollYProgress,
    isMobile ? [0, 1] : [HOLD_END, 0.99],
    isMobile ? ["0%", "0%"] : ["0%", "-2%"],
    { clamp: true }
  );
  const handoffHoldOpacity = useClamp01(
    useTransform(
      scrollYProgress,
      isMobile
        ? [0, HOLD_END + 0.02, HOLD_END + 0.08, 0.998, 1]
        : [0, HOLD_END + 0.03, HOLD_END + 0.1, 0.99, 1],
      [0, 0, 1, 1, 1],
      { clamp: true }
    )
  );

  const sceneHeight = isMobile
    ? `calc(${cfg.TRANSITION_SCROLL_VH}vh + ${cfg.WHO_ROTATE_SCROLL_VH + cfg.WHO_LAST_HOLD_VH + cfg.HANDOFF_BUFFER_VH}vh)`
    : `calc(${cfg.TRANSITION_SCROLL_VH + WHO_REMAINDER_VH}vh)`;

  return (
    <div
      ref={sceneRef}
      data-scroll-scene="btc-who"
      className="relative overflow-x-clip"
      style={{
        height: sceneHeight,
        background:
          "linear-gradient(to bottom, #ffffff 0%, #ffffff 22%, #111111 38%, #0d0d0d 88%, #0a0a0a 100%)",
      }}
    >
      {!isMobile && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[28vh] min-h-48"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, rgba(17,17,17,0.45) 25%, #0d0d0d 55%, #0a0a0a 100%)",
          }}
        />
      )}
      <div className="sticky top-0 z-20 h-[100dvh] w-full overflow-hidden bg-white [transform:translateZ(0)]">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[5] bg-white"
          style={{ opacity: whiteBgOpacity }}
        />

        <motion.div
          className="absolute inset-0 z-[14] bg-[#111111]"
          style={{ y: whoPanelY, opacity: whoPanelOpacity }}
        >
          {!isMobile && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[30]"
              style={{
                y: whoExitY,
                background:
                  "linear-gradient(to bottom, transparent 55%, rgba(10,10,10,0.55) 80%, #0a0a0a 100%)",
              }}
            />
          )}
          <WhoWeAre
            sceneProgress={whoProgress}
            sceneScrollProgress={scrollYProgress}
            transitionProgress={transitionProgress}
            embedded
          />
        </motion.div>

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[28] bg-white"
          style={{ opacity: btcTextBackdropOpacity }}
        />

        <BTCIdentity
          progress={transitionProgress}
          transitionProgress={transitionProgress}
          enterProgress={enterProgress}
          embedded
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[45] bg-[#0a0a0a]"
          style={{ opacity: handoffHoldOpacity }}
        />
      </div>
    </div>
  );
}

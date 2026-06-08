import React, { useEffect, useState } from "react";
import type { MotionValue } from "framer-motion";
import { motion, useTransform, useSpring } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { clamp01, useClamp01 } from "@/lib/landingMotion";

const IMG_B =
  "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=1200&h=1200&fit=crop&q=85";
const IMG_T =
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=1200&fit=crop&q=85";
const IMG_C =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=1200&fit=crop&q=85";
const IMG_WORDMARK =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=2400&h=400&fit=crop&q=85";

const DESKTOP_SPRING = { stiffness: 60, damping: 22, mass: 0.8 };
const MOBILE_SPRING = { stiffness: 80, damping: 28, mass: 0.8 };
const NAV_HEIGHT = "4rem";

const ENTER_SCALE_START = 0.62;
const EXIT_SCALE_END = 0.06;

type BTCIdentityProps = {
  progress: MotionValue<number>;
  transitionProgress?: MotionValue<number>;
  enterProgress?: MotionValue<number>;
  embedded?: boolean;
};

export function BTCIdentity({
  progress,
  transitionProgress,
  enterProgress,
  embedded = false,
}: BTCIdentityProps) {
  const isMobile = useIsMobile();
  const t = transitionProgress ?? progress;
  const springConfig = isMobile ? MOBILE_SPRING : DESKTOP_SPRING;

  const [sectionHeight, setSectionHeight] = useState("300vh");
  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 768) {
        setSectionHeight("180vh");
      } else {
        setSectionHeight("300vh");
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const embeddedEnterScale = enterProgress
    ? useTransform(enterProgress, [0.72, 1], [ENTER_SCALE_START, 1], { clamp: true })
    : null;
  const embeddedExitScale = useTransform(
    progress,
    [0.34, 0.6],
    [1, EXIT_SCALE_END],
    { clamp: true }
  );
  const embeddedScale = embeddedEnterScale
    ? useTransform(
        [embeddedEnterScale, embeddedExitScale, enterProgress!, progress],
        ([enterS, exitS, enter, prog]) => {
          if (Number(enter) < 0.995) return Number(enterS);
          if (Number(prog) < 0.34) return 1;
          return Number(exitS);
        }
      )
    : null;

  const standaloneScale = useTransform(
    progress,
    [0, 0.04, 0.1, 0.4, 0.6],
    [0.88, 0.96, 1, isMobile ? 0.4 : 0.45, isMobile ? 0.1 : 0.12],
    { clamp: true }
  );
  const scale = embedded ? embeddedScale! : useSpring(standaloneScale, springConfig);

  const embeddedY = useTransform(progress, [0.34, 0.6], ["0vh", "0vh"], { clamp: true });
  const standaloneY = useTransform(
    progress,
    [0, 0.04, 0.1, 0.4, 0.6],
    isMobile
      ? ["4vh", "1vh", "0vh", "-24vh", "-42vh"]
      : ["5vh", "1.5vh", "0vh", "-22vh", "-50vh"],
    { clamp: true }
  );
  const y = embedded ? embeddedY : useSpring(standaloneY, springConfig);

  const embeddedEnterOpacity = enterProgress
    ? useClamp01(useTransform(enterProgress, [0.72, 0.82, 1], [0.95, 1, 1], { clamp: true }))
    : null;
  const embeddedExitOpacity = useClamp01(
    useTransform(t, [0.38, 0.58], [1, 0], { clamp: true })
  );
  const embeddedOpacity =
    embeddedEnterOpacity
      ? useClamp01(
          useTransform([embeddedEnterOpacity, embeddedExitOpacity], ([eo, xo]) =>
            clamp01(Number(eo) * Number(xo))
          )
        )
      : embeddedExitOpacity;

  const wordmarkOpacity = embedded
    ? useClamp01(
        useTransform(
          enterProgress && t ? [enterProgress, t] : t,
          (latest) => {
            if (Array.isArray(latest) && enterProgress) {
              const [enter, prog] = latest;
              const enterVal = Number(enter);
              const progVal = Number(prog);
              const inReveal =
                enterVal < 0.78 ? 0 : enterVal >= 0.92 ? 1 : (enterVal - 0.78) / 0.14;
              const outFade =
                progVal < 0.36 ? 1 : progVal >= 0.54 ? 0 : 1 - (progVal - 0.36) / 0.18;
              return clamp01(inReveal * outFade);
            }
            return clamp01(Number(latest) < 0.18 ? 0 : 1);
          }
        )
      )
    : useClamp01(useTransform(t, [0, 0.04, 0.18, 1], [1, 1, 0, 0], { clamp: true }));

  const taglineOpacity = embedded
    ? useClamp01(
        useTransform(
          enterProgress && t ? [enterProgress, t] : t,
          (latest) => {
            if (Array.isArray(latest) && enterProgress) {
              const [enter, prog] = latest;
              const enterVal = Number(enter);
              const progVal = Number(prog);
              const inReveal =
                enterVal < 0.84 ? 0 : enterVal >= 0.96 ? 1 : (enterVal - 0.84) / 0.12;
              const outFade =
                progVal < 0.34 ? 1 : progVal >= 0.52 ? 0 : 1 - (progVal - 0.34) / 0.18;
              return clamp01(inReveal * outFade);
            }
            return clamp01(Number(latest) < 0.2 ? 0 : 1);
          }
        )
      )
    : useClamp01(useTransform(t, [0, 0.06, 0.2, 1], [1, 1, 0, 0], { clamp: true }));

  const letterStyle = (
    imageUrl: string,
    extraStyle?: React.CSSProperties
  ): React.CSSProperties => ({
    fontFamily: "'Space Grotesk', 'Arial Black', 'Helvetica Neue', sans-serif",
    fontWeight: 900,
    lineHeight: 0.94,
    backgroundImage: `url("${imageUrl}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    color: "transparent",
    ...(!embedded || !isMobile ? { willChange: "transform" as const } : {}),
    backfaceVisibility: "hidden",
    WebkitFontSmoothing: "antialiased",
    userSelect: "none",
    ...extraStyle,
  });

  const content = (
    <>
      {!embedded && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[15] bg-white"
        />
      )}

      <motion.div
        className="btc-identity-wrapper relative z-30 flex w-full flex-col items-center"
        style={{
          scale,
          y,
          opacity: embedded ? embeddedOpacity : 1,
          transformOrigin: "center center",
          paddingTop: isMobile ? 0 : undefined,
          height: `calc(100dvh - ${NAV_HEIGHT})`,
          justifyContent: "center",
          gap: 0,
        }}
      >
        <div className="btc-letters-row">
          <span
            className="btc-letter btc-letter-b"
            style={letterStyle(IMG_B, {
              fontSize: isMobile ? "clamp(39vw, 41vw, 170px)" : undefined,
            })}
          >
            B
          </span>
          <span
            className="btc-letter btc-letter-t"
            style={letterStyle(IMG_T, {
              fontSize: isMobile ? "clamp(37vw, 39vw, 162px)" : undefined,
            })}
          >
            T
          </span>
          <span
            className="btc-letter btc-letter-c"
            style={letterStyle(IMG_C, {
              fontSize: isMobile ? "clamp(39vw, 41vw, 170px)" : undefined,
            })}
          >
            C
          </span>
        </div>

        <motion.div
          className="btc-wordmark-text w-full shrink-0 text-center"
          style={{
            ...letterStyle(IMG_WORDMARK, {
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              backgroundPosition: "center 35%",
              ...(isMobile
                ? {
                    fontSize: "clamp(17px, 6.2vw, 27px)",
                    whiteSpace: "normal",
                    textAlign: "center",
                    width: "100%",
                    marginTop: "0.75rem",
                  }
                : {}),
            }),
            opacity: wordmarkOpacity,
          }}
        >
          BENGALURUTECH COMMUNITY
        </motion.div>

        <motion.p
          className="btc-tagline pointer-events-none shrink-0 px-4 text-center"
          style={{
            opacity: taglineOpacity,
            ...(isMobile
              ? {
                  fontSize: 14.5,
                  textAlign: "center",
                  paddingInline: "1.5rem",
                  marginTop: "1.15rem",
                  lineHeight: 1.6,
                }
              : {}),
          }}
        >
          The heartbeat of India&apos;s Silicon Valley.
          <br />
          <span className="btc-tagline-sub">12,000+ builders, one community.</span>
        </motion.p>
      </motion.div>
    </>
  );

  if (embedded) {
    return (
      <div
        id="about"
        data-btc-identity
        className="pointer-events-none relative z-30 h-full w-full"
      >
        {content}
      </div>
    );
  }

  return (
    <section
      id="about"
      data-btc-identity
      className="relative w-full shrink-0"
      style={{ height: sectionHeight, background: "#ffffff" }}
    >
      <div className="sticky top-0 h-full w-full overflow-hidden bg-white">{content}</div>
    </section>
  );
}

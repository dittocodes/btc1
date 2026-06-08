import { Fragment, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { AnimatedStat } from "@/components/landing/AnimatedStat";
import { useIsMobile } from "@/hooks/useIsMobile";
import { entranceY, useClamp01 } from "@/lib/landingMotion";
import { useLandingBootState } from "@/contexts/LandingBootContext";
import { HERO_VIDEO } from "@/lib/landingBoot";

const STATS = [
  { value: 12847, suffix: "+", label: "Members" },
  { value: 634, label: "Startups" },
  { value: 247, label: "Events" },
  { value: 87, prefix: "₹", suffix: "Cr+", label: "Facilitated" },
] as const;

export function Hero() {
  const isMobile = useIsMobile();
  const { bootReady } = useLandingBootState();
  const heroRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!bootReady || !videoRef.current) return;
    videoRef.current.play().catch(() => undefined);
  }, [bootReady]);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });

  const contentY = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    ["0%", "12%", "28%"],
    { clamp: true }
  );
  const textOpacity = useClamp01(
    useTransform(scrollYProgress, [0, 0.35, 0.58, 1], [1, 0.85, 0, 0], { clamp: true })
  );
  const textY = useTransform(scrollYProgress, [0, 0.55], ["0px", "-48px"], { clamp: true });
  const statsOpacity = useClamp01(
    useTransform(scrollYProgress, [0, 0.45, 0.65, 0.82, 1], [1, 1, 0.4, 0.08, 0], {
      clamp: true,
    })
  );
  const enterY = entranceY(isMobile);

  return (
    <section
      ref={heroRef}
      data-scroll-scene="hero"
      className="relative z-30 h-[100vh] w-full overflow-hidden bg-zinc-950"
    >
      <div className="relative sticky top-0 z-30 flex h-screen w-full items-center justify-center overflow-hidden bg-zinc-950">
        <div className="absolute inset-0 z-0 bg-zinc-950">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          src={HERO_VIDEO}
          autoPlay={bootReady}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
        />
        </div>

        <div
          className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(13,1,40,0.5) 45%, rgba(0,0,0,0.35) 100%)",
        }}
        />

        <div
          className="absolute bottom-0 left-0 right-0 z-10 h-40"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 70%)",
        }}
        />

        <motion.div
          className="relative z-20 flex w-full flex-col items-center justify-center px-4 pt-16 text-center md:px-6 md:pt-20"
        style={{ y: contentY }}
      >
        <motion.div style={{ opacity: textOpacity, y: textY }}>
          <motion.span
            className="mb-4 inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-sans text-xs font-semibold uppercase tracking-wider text-white/90 md:hidden"
            initial={{ opacity: 0, y: enterY }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Bengaluru Tech Community
          </motion.span>

          <motion.h1
            className="font-display font-black text-white md:max-w-[800px]"
            style={{
              fontSize: isMobile ? "clamp(38px, 9.5vw, 52px)" : "clamp(48px, 7vw, 88px)",
              lineHeight: isMobile ? 0.93 : 0.92,
              letterSpacing: "-0.02em",
              textShadow: "0 0 60px rgba(124,58,237,0.4)",
            }}
            initial={{ opacity: 0, y: enterY }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
          >
            Where Bengaluru
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #A78BFA 0%, #7C3AED 50%, #C4B5FD 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Builds Together
            </span>
          </motion.h1>

          <motion.p
            className="mx-auto mt-5 max-w-xs px-4 font-sans font-light opacity-80 md:max-w-[540px] md:px-0 md:opacity-100"
            style={{
              fontSize: isMobile ? "0.875rem" : "clamp(17px, 1.8vw, 22px)",
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1.65,
            }}
            initial={{ opacity: 0, y: isMobile ? 16 : 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
          >
            The platform powering{" "}
            <span className="font-medium text-violet-300">12,000+</span> founders, engineers,
            investors, and builders shaping India&apos;s Silicon Valley.
          </motion.p>

          <motion.div
            className="mx-auto mt-10 flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row sm:gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75 }}
          >
            <a
              href="/register"
              className="w-full rounded-xl py-4 font-sans text-sm font-semibold text-white transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-transparent sm:w-auto sm:px-8 sm:text-base"
              style={{
                background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                boxShadow: "0 0 40px rgba(124,58,237,0.45)",
              }}
            >
              Join the Community
            </a>
            <a
              href="#about"
              className="w-full rounded-xl border-[1.5px] border-white/30 bg-transparent py-4 font-sans text-sm font-medium text-white transition hover:border-white/50 hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-transparent sm:w-auto sm:px-8 sm:text-base"
            >
              Explore the Platform
            </a>
          </motion.div>
        </motion.div>
        </motion.div>

        <motion.div
          className="absolute bottom-0 left-0 right-0 z-20"
          style={{ opacity: statsOpacity }}
        >
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 bg-gradient-to-t from-black/55 via-black/25 to-transparent px-8 pb-8 pt-10 md:flex md:items-center md:justify-center md:gap-12 md:pb-10 md:pt-12">
          {STATS.map((stat, index) => (
            <Fragment key={stat.label}>
              {index > 0 && (
                <div className="hidden h-8 w-px self-center bg-white/10 md:block" />
              )}
              <div className="flex flex-col items-center">
                <div
                  className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl"
                  style={{ textShadow: "0 1px 12px rgba(0,0,0,0.45)" }}
                >
                  <AnimatedStat
                    value={stat.value}
                    prefix={"prefix" in stat ? stat.prefix : ""}
                    suffix={"suffix" in stat ? stat.suffix : ""}
                    duration={2}
                  />
                </div>
                <div className="mt-1 font-sans text-xs font-semibold uppercase tracking-wider text-white/75 md:tracking-[0.18em]">
                  {stat.label}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
        </motion.div>
      </div>
    </section>
  );
}

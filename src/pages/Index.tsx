import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IntroLoader } from "@/components/landing/IntroLoader";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { BTCWhoScene } from "@/components/landing/BTCWhoScene";
import { BengaluruTimeline } from "@/components/landing/BengaluruTimeline";
import { WhatWeDo } from "@/components/landing/WhatWeDo";
import { EventsCalendar } from "@/components/landing/EventsCalendar";
import { MediaTeaser } from "@/components/landing/MediaTeaser";
import { ContactSection } from "@/components/landing/ContactSection";
import { Footer } from "@/components/landing/Footer";
import { scrollToSection } from "@/lib/scrollToSection";
import { createLandingLenisOptions } from "@/lib/landingScroll";
import {
  createWhoHeadlineSnapController,
  type WhoHeadlineSnapController,
} from "@/lib/landingWhoSnap";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLandingBoot } from "@/hooks/useLandingBoot";
import { LandingBootContext } from "@/contexts/LandingBootContext";
import { MIN_INTRO_MS } from "@/lib/landingBoot";

function LandingContent() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <BTCWhoScene />
        <BengaluruTimeline />
        <WhatWeDo />
        <EventsCalendar />
        <MediaTeaser />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}

export default function Index() {
  const { preloadReady, mountThresholdMet } = useLandingBoot();
  const [minIntroElapsed, setMinIntroElapsed] = useState(false);
  const [animationExitReady, setAnimationExitReady] = useState(false);
  const isMobile = useIsMobile();
  const lenisRef = useRef<{ destroy: () => void; scrollTo: (target: number | string | HTMLElement, options?: object) => void } | null>(null);
  const whoSnapRef = useRef<WhoHeadlineSnapController | null>(null);

  const bootReady = preloadReady && animationExitReady;
  const canExit = preloadReady && minIntroElapsed;
  const paused = mountThresholdMet && !bootReady;
  const showLanding = mountThresholdMet;

  useEffect(() => {
    const timer = window.setTimeout(() => setMinIntroElapsed(true), MIN_INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!bootReady) return;

    const hash = window.location.hash;
    if (hash) {
      const scroll = () => scrollToSection(hash);
      scroll();
      const t = window.setTimeout(scroll, 150);
      return () => window.clearTimeout(t);
    }
  }, [bootReady]);

  useEffect(() => {
    if (!bootReady) return;

    let rafId = 0;
    const whoSnap = isMobile ? null : createWhoHeadlineSnapController(false);
    whoSnapRef.current = whoSnap;

    import("lenis")
      .then(({ default: Lenis }) => {
        const lenis = new Lenis(createLandingLenisOptions(isMobile));
        lenisRef.current = lenis;
        whoSnap?.attach(lenis);

        window.__btcLenis = lenis;
        document.documentElement.classList.add("lenis", "lenis-smooth");

        const raf = (time: number) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      })
      .catch(() => undefined);

    return () => {
      cancelAnimationFrame(rafId);
      whoSnapRef.current?.detach();
      whoSnapRef.current = null;
      lenisRef.current?.destroy();
      lenisRef.current = null;
      delete window.__btcLenis;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, [bootReady, isMobile]);

  return (
    <LandingBootContext.Provider value={{ bootReady, paused }}>
      <IntroLoader
        canExit={canExit}
        onAnimationExitReady={() => setAnimationExitReady(true)}
      />

      {showLanding && (
        <div
          data-booting={paused ? "true" : undefined}
          aria-hidden={paused}
          className={
            bootReady
              ? undefined
              : "fixed inset-0 opacity-0 pointer-events-none invisible overflow-hidden"
          }
        >
          <AnimatePresence>
            {bootReady ? (
              <motion.div
                key="landing-visible"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <LandingContent />
              </motion.div>
            ) : (
              <div key="landing-hidden">
                <LandingContent />
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </LandingBootContext.Provider>
  );
}

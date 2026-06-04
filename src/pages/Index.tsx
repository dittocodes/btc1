import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IntroLoader } from "@/components/landing/IntroLoader";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { BTCIdentity } from "@/components/landing/BTCIdentity";
import { WhoWeAre } from "@/components/landing/WhoWeAre";
import { BengaluruTimeline } from "@/components/landing/BengaluruTimeline";
import { WhatWeDo } from "@/components/landing/WhatWeDo";
import { EventsCalendar } from "@/components/landing/EventsCalendar";
import { MediaTeaser } from "@/components/landing/MediaTeaser";
import { ContactSection } from "@/components/landing/ContactSection";
import { Footer } from "@/components/landing/Footer";
import { scrollToSection } from "@/lib/scrollToSection";

export default function Index() {
  const [loaderDone, setLoaderDone] = useState(false);
  const lenisRef = useRef<{ destroy: () => void; scrollTo: (target: number | string | HTMLElement, options?: object) => void } | null>(null);

  useEffect(() => {
    if (!loaderDone) return;

    const hash = window.location.hash;
    if (hash) {
      const scroll = () => scrollToSection(hash);
      scroll();
      const t = window.setTimeout(scroll, 150);
      return () => window.clearTimeout(t);
    }
  }, [loaderDone]);

  useEffect(() => {
    if (!loaderDone) return;

    let rafId = 0;
    import("lenis")
      .then(({ default: Lenis }) => {
        const lenis = new Lenis({
          duration: 1.3,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          gestureOrientation: "vertical",
          smoothWheel: true,
        });
        lenisRef.current = lenis;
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
      lenisRef.current?.destroy();
      lenisRef.current = null;
      delete window.__btcLenis;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, [loaderDone]);

  return (
    <>
      <IntroLoader onComplete={() => setLoaderDone(true)} />

      <AnimatePresence>
        {loaderDone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Navbar />
            <main>
              <Hero />
              <BTCIdentity />
              <WhoWeAre />
              <BengaluruTimeline />
              <WhatWeDo />
              <EventsCalendar />
              <MediaTeaser />
              <ContactSection />
            </main>
            <Footer />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

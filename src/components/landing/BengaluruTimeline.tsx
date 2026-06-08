import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { TIMELINE_VH_PER_EVENT } from "@/lib/landingScroll";
import { useClamp01 } from "@/lib/landingMotion";

const NAV_SAFE_TOP = "4rem";

const TIMELINE_EVENTS = [
  {
    year: "1984",
    event: "Texas Instruments Arrives",
    subtitle: "The spark that lit the fire.",
    description:
      "Texas Instruments established its first R&D center outside the US in Bengaluru, planting the seed of what would become India's largest technology ecosystem.",
    images: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "1991",
    event: "Liberalization Opens Gates",
    subtitle: "India opens. Bengaluru leads.",
    description:
      "India's economic reforms opened the floodgates for global technology investment. Bengaluru became the preferred destination for multinational tech companies.",
    images: [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "1999",
    event: "NASSCOM + Infosys Era",
    subtitle: "India's IT story begins here.",
    description:
      "Infosys, Wipro, and Mindtree — all shaped by Bengaluru — rose to global prominence. Electronic City became a landmark.",
    images: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1497366858526-0766f4c5c86b?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "2008",
    event: "Startup Revolution Begins",
    subtitle: "Founders replace employees.",
    description:
      "A new generation of Bengaluru engineers stopped taking jobs and started building companies. Flipkart proved world-class products could be built here.",
    images: [
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "2016",
    event: "Unicorn Capital of India",
    subtitle: "Billion-dollar companies per quarter.",
    description:
      "Bengaluru produced more unicorns than any other Indian city. Swiggy, Razorpay, Meesho, Ola — the city built a playbook of its own.",
    images: [
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "2024",
    event: "The AI & Deep Tech Wave",
    subtitle: "Foundation models, from here.",
    description:
      "Bengaluru developers are building the infrastructure of the AI era — GPU clusters, LLM startups, and deep-tech research labs.",
    images: [
      "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=500&fit=crop",
    ],
  },
  {
    year: "2026",
    event: "BengaluruTech Community",
    subtitle: "The ecosystem, unified.",
    description:
      "BTC brings together everyone who makes Bengaluru's tech scene — connecting talent with opportunity, vision with capital, and builders with builders.",
    images: [
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600&h=400&fit=crop",
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=500&fit=crop",
    ],
  },
];

export function BengaluruTimeline() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [exited, setExited] = useState(false);
  const [panelWidth, setPanelWidth] = useState(
    Math.max(typeof window !== "undefined" ? window.innerWidth : 1200, 390)
  );
  const isMobile = useIsMobile();

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      setPanelWidth(w < 768 ? w : Math.max(w, 1200));
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const eventCount = TIMELINE_EVENTS.length;
  const totalWidth = panelWidth * eventCount;

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"],
  });

  const horizontalProgress = useClamp01(
    useTransform(
      sectionProgress,
      isMobile ? [0, 0.14, 1] : [0, 0.3, 1],
      [0, 0, 1],
      { clamp: true }
    )
  );
  const rawX = useTransform(
    horizontalProgress,
    [0, 1],
    ["0px", `-${totalWidth - panelWidth}px`]
  );
  const x = rawX;

  const enterOpacity = useClamp01(
    useTransform(
      enterProgress,
      isMobile ? [0, 0.72, 0.98, 1] : [0, 0.42, 0.92, 1],
      [0, 0, 1, 1],
      { clamp: true }
    )
  );

  const sectionHeight = exited
    ? "auto"
    : isMobile
      ? `${eventCount * TIMELINE_VH_PER_EVENT.mobile}vh`
      : `${eventCount * TIMELINE_VH_PER_EVENT.desktop}vh`;

  const skipToNext = () => {
    setExited(true);
    setTimeout(() => {
      document.getElementById("what-we-do")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <section
      id="timeline"
      ref={sectionRef}
      data-scroll-scene="timeline"
      style={{ height: sectionHeight }}
      className="relative isolate z-[5] mt-0 bg-[#0a0a0a] pt-0 md:pt-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-30 hidden h-[22vh] min-h-40 md:block"
        style={{
          background:
            "linear-gradient(to bottom, #111111 0%, #0f0f0f 35%, #0d0d0d 60%, transparent 100%)",
        }}
      />

      <div
        className={exited ? "relative" : "sticky top-0 z-10 h-[100dvh] overflow-hidden"}
      >
        <motion.div
          className="relative h-full w-full [transform:translateZ(0)]"
          style={{ opacity: exited ? 1 : enterOpacity }}
        >
        <div
          className="absolute inset-x-0 top-0 z-20 px-6 md:px-8"
          style={{ paddingTop: `calc(${NAV_SAFE_TOP} + 0.5rem)` }}
        >
          <div className="inline-flex items-center gap-3 rounded-full border border-violet-400/50 bg-violet-500/15 px-5 py-2.5 shadow-[0_0_28px_rgba(124,58,237,0.35)] backdrop-blur-sm">
            <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.9)]" />
            <span className="font-display text-base font-bold uppercase tracking-[0.22em] text-violet-200 md:text-lg">
              Why Bengaluru
            </span>
          </div>
        </div>

        <motion.div className="flex h-full pt-16" style={{ x, width: totalWidth }}>
          {TIMELINE_EVENTS.map((event, index) => (
            <div
              key={event.year}
              className={`relative flex h-full flex-shrink-0 ${
                isMobile ? "items-center" : "items-center"
              }`}
              style={{ width: panelWidth }}
            >
              <div className={`absolute left-0 right-0 h-px bg-white/10 ${isMobile ? "hidden" : "top-1/2"}`} />

              <motion.div
                className={`relative z-10 flex w-full flex-col items-start md:flex-row md:gap-24 ${
                  isMobile ? "gap-4 px-6 pb-24 pt-20" : "gap-8 px-8 md:px-24"
                }`}
                initial={false}
                style={{
                  opacity: index === 0 ? enterOpacity : 1,
                }}
              >
                <div className="flex flex-shrink-0 flex-col">
                  <div
                    className="font-display font-black leading-none"
                    style={{
                      fontSize: isMobile
                        ? "clamp(72px, 18vw, 110px)"
                        : "clamp(80px, 14vw, 200px)",
                      color: index === eventCount - 1 ? "transparent" : "white",
                      WebkitTextStroke: index === eventCount - 1 ? "2px #7C3AED" : "none",
                    }}
                  >
                    {event.year}
                  </div>
                  <div className="my-6 flex items-center gap-3">
                    <div
                      className={`flex-shrink-0 rounded-full bg-violet-500 ${
                        isMobile
                          ? "h-2 w-2"
                          : "h-4 w-4 ring-4 ring-violet-500/20"
                      }`}
                    />
                    <div
                      className={`h-px bg-white/10 ${
                        isMobile ? "w-20" : "min-w-[80px] flex-1"
                      }`}
                    />
                  </div>
                  <h3
                    className={`mb-2 font-display font-bold text-white ${
                      isMobile ? "max-w-[85vw]" : "max-w-xs"
                    }`}
                    style={{
                      fontSize: isMobile
                        ? "clamp(20px, 5.5vw, 28px)"
                        : "clamp(20px, 2.5vw, 36px)",
                    }}
                  >
                    {event.event}
                  </h3>
                  <p
                    className={`mb-4 font-semibold text-violet-400 ${
                      isMobile ? "text-sm" : "max-w-xs text-sm md:text-base"
                    }`}
                  >
                    {event.subtitle}
                  </p>
                  <p
                    className={`leading-relaxed text-zinc-400 ${
                      isMobile
                        ? "max-w-[85vw] text-sm"
                        : "max-w-sm text-sm md:text-base"
                    }`}
                  >
                    {event.description}
                  </p>
                  <div
                    className={`font-bold text-zinc-700 ${
                      isMobile ? "mt-4 text-xs" : "mt-8 text-sm"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")} / {String(eventCount).padStart(2, "0")}
                  </div>
                </div>

                {isMobile && (
                  <div className="relative mt-2 w-full max-w-[85vw] flex-shrink-0 overflow-hidden rounded-xl shadow-lg">
                    <img
                      src={event.images[0]}
                      alt=""
                      className="aspect-[16/10] h-auto w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                  </div>
                )}

                <div
                  className={`relative flex-shrink-0 ${isMobile ? "hidden" : "hidden md:flex"}`}
                  style={{ width: 380, height: 420 }}
                >
                  <motion.div
                    className="absolute left-0 top-0 h-72 w-72 overflow-hidden rounded-2xl shadow-2xl"
                    style={{ opacity: index === 0 ? enterOpacity : 1 }}
                  >
                    <img src={event.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </motion.div>
                  {event.images[1] && (
                    <motion.div
                      className="absolute bottom-0 right-0 h-56 w-52 overflow-hidden rounded-2xl border-4 border-zinc-900 shadow-2xl"
                      style={{ opacity: index === 0 ? enterOpacity : 1 }}
                    >
                      <img src={event.images[1]} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>
          ))}
        </motion.div>

        <div
          className={`absolute left-1/2 z-20 -translate-x-1/2 ${
            isMobile ? "bottom-4 w-[60vw]" : "bottom-12 w-48 md:w-72"
          }`}
        >
          <div className="h-px overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full origin-left rounded-full"
              style={{
                background: "linear-gradient(90deg, #7C3AED, #C4B5FD)",
                scaleX: horizontalProgress,
              }}
            />
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-xs text-zinc-600">1984</span>
            <span className="text-xs text-zinc-600">Today</span>
          </div>
        </div>

        <motion.button
          type="button"
          className={`absolute z-20 flex items-center gap-2 rounded-full border border-white/20 text-white/60 transition-all duration-200 hover:border-white/50 hover:text-white ${
            isMobile
              ? "bottom-16 right-4 px-4 py-2.5 text-xs"
              : "bottom-8 right-8 px-5 py-2.5 text-sm"
          }`}
          onClick={skipToNext}
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <span>{isMobile ? "Skip section" : "Skip to next section"}</span>
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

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
  const [itemWidth, setItemWidth] = useState(1200);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const update = () => {
      setItemWidth(Math.max(window.innerWidth, 1200));
      setIsMobile(window.innerWidth < 768);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const eventCount = TIMELINE_EVENTS.length;
  const scrollMultiplier = isMobile ? 5 : eventCount;
  const totalWidth = itemWidth * eventCount;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["0px", `-${totalWidth - itemWidth}px`]);
  const sectionHeight = exited ? "auto" : `${scrollMultiplier * 100}vh`;

  const skipToNext = () => {
    setExited(true);
    setTimeout(() => {
      document.getElementById("what-we-do")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  if (isMobile && !exited) {
    return (
      <section id="timeline" ref={sectionRef} className="relative py-20 px-4 bg-[#0a0a0a]" data-lenis-prevent>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-2 h-2 rounded-full bg-violet-400" />
          <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Why Bengaluru</span>
        </div>
        <div className="space-y-16">
          {TIMELINE_EVENTS.map((event, index) => (
            <article key={event.year} className="border-l-2 border-violet-500/40 pl-6">
              <p className="text-6xl font-black text-white/20 font-display">{event.year}</p>
              <h3 className="text-white font-bold text-xl mt-2 font-display">{event.event}</h3>
              <p className="text-violet-400 text-sm font-semibold mt-1">{event.subtitle}</p>
              <p className="text-zinc-400 text-sm mt-3 leading-relaxed">{event.description}</p>
              <p className="text-zinc-700 font-bold text-xs mt-4">
                {String(index + 1).padStart(2, "0")} / {String(eventCount).padStart(2, "0")}
              </p>
            </article>
          ))}
        </div>
        <button
          type="button"
          onClick={skipToNext}
          className="mt-10 w-full py-3 rounded-full border border-white/20 text-white/70 text-sm"
        >
          Continue to platform features
        </button>
      </section>
    );
  }

  return (
    <section
      id="timeline"
      ref={sectionRef}
      style={{ height: sectionHeight, background: "#0a0a0a" }}
      className="relative"
      data-lenis-prevent
    >
      <div className={exited ? "relative" : "sticky top-0 h-screen overflow-hidden"}>
        <div className="absolute top-8 left-8 z-20 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-violet-400" />
          <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Why Bengaluru</span>
        </div>

        <motion.div className="flex h-screen" style={{ x, width: totalWidth }}>
          {TIMELINE_EVENTS.map((event, index) => (
            <div
              key={event.year}
              className="relative flex-shrink-0 h-full flex items-center"
              style={{ width: itemWidth }}
            >
              <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10" />
              <div className="relative z-10 w-full px-8 md:px-24 flex flex-col md:flex-row items-start gap-8 md:gap-24">
                <div className="flex-shrink-0 flex flex-col">
                  <div
                    className="font-black leading-none font-display"
                    style={{
                      fontSize: "clamp(80px, 14vw, 200px)",
                      color: index === eventCount - 1 ? "transparent" : "white",
                      WebkitTextStroke: index === eventCount - 1 ? "2px #7C3AED" : "none",
                    }}
                  >
                    {event.year}
                  </div>
                  <div className="flex items-center gap-3 my-6">
                    <div className="w-4 h-4 rounded-full bg-violet-500 ring-4 ring-violet-500/20 flex-shrink-0" />
                    <div className="h-px flex-1 bg-white/10 min-w-[80px]" />
                  </div>
                  <h3
                    className="text-white font-bold mb-2 max-w-xs font-display"
                    style={{ fontSize: "clamp(20px, 2.5vw, 36px)" }}
                  >
                    {event.event}
                  </h3>
                  <p className="text-violet-400 font-semibold text-sm md:text-base mb-4 max-w-xs">{event.subtitle}</p>
                  <p className="text-zinc-400 leading-relaxed max-w-sm text-sm md:text-base">{event.description}</p>
                  <div className="mt-8 text-zinc-700 font-bold text-sm">
                    {String(index + 1).padStart(2, "0")} / {String(eventCount).padStart(2, "0")}
                  </div>
                </div>
                <div className="relative flex-shrink-0 hidden md:flex" style={{ width: 380, height: 420 }}>
                  <div className="absolute top-0 left-0 w-72 h-72 rounded-2xl overflow-hidden shadow-2xl">
                    <img src={event.images[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                  {event.images[1] && (
                    <div className="absolute bottom-0 right-0 w-52 h-56 rounded-2xl overflow-hidden shadow-2xl border-4 border-zinc-900">
                      <img src={event.images[1]} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-48 md:w-72 z-20">
          <div className="h-px bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full origin-left"
              style={{
                background: "linear-gradient(90deg, #7C3AED, #C4B5FD)",
                scaleX: scrollYProgress,
              }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-zinc-600 text-xs">1984</span>
            <span className="text-zinc-600 text-xs">Today</span>
          </div>
        </div>

        <motion.button
          type="button"
          className="absolute bottom-8 right-8 z-20 flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 text-white/60 hover:text-white hover:border-white/50 transition-all duration-200 text-sm"
          onClick={skipToNext}
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <span>Skip to next section</span>
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.button>
      </div>
    </section>
  );
}

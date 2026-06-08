import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLandingBootState } from "@/contexts/LandingBootContext";

const LiveClock = () => {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "Asia/Kolkata",
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
};

const TICKER_IMAGES = [
  { src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=360&h=240&fit=crop", label: "Demo Day #7" },
  { src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=360&h=240&fit=crop", label: "Hackathon 2025" },
  { src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=360&h=240&fit=crop", label: "Mentorship" },
  { src: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=360&h=240&fit=crop", label: "Bengaluru" },
  { src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=360&h=240&fit=crop", label: "Founders" },
  { src: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=360&h=240&fit=crop", label: "Mentors" },
  { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=360&h=240&fit=crop", label: "Engineers" },
  { src: "https://images.unsplash.com/photo-1541746972996-4e0b0f43e02a?w=360&h=240&fit=crop", label: "Products" },
  { src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=360&h=240&fit=crop", label: "Workspace" },
  { src: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=360&h=240&fit=crop", label: "Remote Work" },
];

const PortfolioTicker = () => {
  const reducedMotion = useReducedMotion();
  const { paused } = useLandingBootState();
  const isMobile = useIsMobile();
  const tickerPaused = reducedMotion || paused;
  const imgW = isMobile ? 180 : 240;
  const imgH = isMobile ? 120 : 160;
  const step = imgW + (isMobile ? 8 : 12);
  const duplicated = [...TICKER_IMAGES, ...TICKER_IMAGES, ...TICKER_IMAGES];

  return (
    <div className="overflow-hidden bg-black py-4">
      <motion.div
        className={`flex ${isMobile ? "gap-2" : "gap-3"}`}
        style={{ width: "max-content" }}
        animate={tickerPaused ? undefined : { x: [0, `-${TICKER_IMAGES.length * step}px`] }}
        transition={
          tickerPaused
            ? undefined
            : { duration: 30, repeat: Infinity, ease: "linear", repeatType: "loop" }
        }
      >
        {duplicated.map((img, i) => (
          <div
            key={i}
            className="group relative flex-shrink-0 cursor-pointer overflow-hidden rounded-xl"
            style={{ width: imgW, height: imgH }}
          >
            <img
              src={img.src}
              alt={img.label}
              className="h-full w-full object-cover opacity-70 grayscale transition-transform duration-500 filter group-hover:scale-110 group-hover:grayscale-0 group-hover:opacity-100"
            />
            <div
              className="absolute bottom-0 left-0 right-0 px-3 py-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest text-white">{img.label}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export function Footer() {
  return (
    <footer>
      <section className="relative overflow-hidden bg-zinc-50 px-4 pb-12 pt-12 md:px-16 md:pb-16 md:pt-20">
        <div className="mb-6 h-3 w-3 rounded-full bg-violet-600 md:mb-8" />

        <div className="flex flex-col items-start justify-between gap-10 lg:flex-row">
          <div className="w-full flex-1 text-left">
            <div className="flex flex-col gap-3 leading-none" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              <span className="text-4xl font-black text-zinc-900 select-none md:hidden">
                LET&apos;S
              </span>
              <div className="h-[200px] w-full overflow-hidden rounded-2xl md:hidden">
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=280&fit=crop"
                  alt="BTC Community"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="hidden flex-wrap items-center gap-4 md:flex">
                <span
                  className="font-black text-zinc-900 select-none"
                  style={{ fontSize: "clamp(48px, 8.5vw, 130px)", lineHeight: 0.9 }}
                >
                  LET&apos;S
                </span>
                <div
                  className="relative flex-shrink-0 overflow-hidden rounded-2xl"
                  style={{ width: "clamp(100px, 14vw, 200px)", height: "clamp(70px, 9.5vw, 140px)" }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=280&fit=crop"
                    alt="BTC Community"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span
                  className="font-black text-zinc-900 select-none"
                  style={{ fontSize: "clamp(48px, 8.5vw, 130px)", lineHeight: 0.9 }}
                >
                  BUILD
                </span>
              </div>
              <span className="text-4xl font-black text-zinc-900 select-none md:hidden">BUILD</span>
            </div>

            <div style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              <div className="text-4xl font-black leading-none text-zinc-900 select-none md:text-[clamp(48px,8.5vw,130px)] md:leading-[0.95]">
                BENGALURU
              </div>
            </div>

            <div style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              <div
                className="text-3xl font-black leading-none text-transparent select-none md:text-[clamp(48px,8.5vw,130px)] md:leading-[0.95]"
                style={{ WebkitTextStroke: "2px #18181b" }}
              >
                TECH ECOSYSTEM.
              </div>
            </div>
          </div>

          <div className="mt-8 w-full flex-shrink-0 lg:max-w-xs lg:pt-8">
            <p className="mb-8 text-sm leading-relaxed text-zinc-600 md:text-lg">
              If building something remarkable in Bengaluru is your thing — you&apos;re in the right place. Join
              12,000+ founders, engineers, and investors who already are.
            </p>

            <Link
              to="/register"
              className="group mt-4 inline-flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-zinc-900 transition-all duration-300 hover:gap-5"
            >
              <span>JOIN THE COMMUNITY</span>
              <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">→</span>
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-200 pt-6 md:mt-10 md:gap-6 md:pt-10">
              {[
                { label: "Twitter / X", href: "https://twitter.com" },
                { label: "LinkedIn", href: "https://linkedin.com" },
                { label: "GitHub", href: "https://github.com" },
                { label: "Instagram", href: "https://instagram.com" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors duration-200 hover:text-zinc-900"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-3 border-t border-zinc-200 pt-8 md:mt-16 md:flex md:flex-wrap md:gap-x-8 md:gap-y-3">
          {[
            { label: "Join Community", href: "/register" },
            { label: "Events", href: "#events-agenda" },
            { label: "Platform", href: "#what-we-do" },
            { label: "Gallery", href: "/gallery" },
            { label: "Media", href: "/media" },
            { label: "Contact", href: "#contact" },
          ].map((link) =>
            link.href.startsWith("/") && !link.href.startsWith("#") ? (
              <Link
                key={link.label}
                to={link.href}
                className="text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors duration-200 hover:text-zinc-900"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-xs font-semibold uppercase tracking-widest text-zinc-400 transition-colors duration-200 hover:text-zinc-900"
              >
                {link.label}
              </a>
            )
          )}
        </div>
      </section>

      <PortfolioTicker />

      <div className="flex flex-col items-center gap-2 bg-black px-4 py-5 text-center md:flex-row md:items-center md:justify-between md:px-16 md:text-left">
        <div className="flex flex-col items-center gap-2 md:flex-row md:gap-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-600">
            © 2026 BengaluruTech Community
          </span>
          <span className="hidden text-xs uppercase tracking-widest text-zinc-600 md:block">
            Bengaluru · Karnataka · India
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8">
          <a href="#privacy" className="text-xs uppercase tracking-widest text-zinc-700 transition-colors hover:text-zinc-400">
            Privacy
          </a>
          <a href="#terms" className="text-xs uppercase tracking-widest text-zinc-700 transition-colors hover:text-zinc-400">
            Terms
          </a>
          <span className="text-xs font-bold tracking-widest text-zinc-500 tabular-nums">
            IST <LiveClock />
          </span>
        </div>
      </div>
    </footer>
  );
}

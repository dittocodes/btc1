import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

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
  const duplicated = [...TICKER_IMAGES, ...TICKER_IMAGES, ...TICKER_IMAGES];

  return (
    <div className="overflow-hidden bg-black py-4">
      <motion.div
        className="flex gap-3"
        style={{ width: "max-content" }}
        animate={reducedMotion ? undefined : { x: [0, `-${TICKER_IMAGES.length * 243}px`] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 30, repeat: Infinity, ease: "linear", repeatType: "loop" }
        }
      >
        {duplicated.map((img, i) => (
          <div
            key={i}
            className="relative flex-shrink-0 group cursor-pointer overflow-hidden rounded-xl"
            style={{ width: 240, height: 160 }}
          >
            <img
              src={img.src}
              alt={img.label}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 filter grayscale group-hover:grayscale-0 opacity-70 group-hover:opacity-100"
            />
            <div
              className="absolute bottom-0 left-0 right-0 px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }}
            >
              <p className="text-white text-xs font-bold uppercase tracking-widest">{img.label}</p>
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
      <section className="bg-zinc-50 px-8 md:px-16 pt-20 pb-16 relative overflow-hidden">
        <div className="w-3 h-3 rounded-full bg-violet-600 mb-8" />

        <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
          <div className="flex-1">
            <div
              className="flex flex-wrap items-center gap-4 leading-none"
              style={{ fontFamily: "Space Grotesk, sans-serif" }}
            >
              <span
                className="font-black text-zinc-900 select-none"
                style={{ fontSize: "clamp(48px, 8.5vw, 130px)", lineHeight: 0.9 }}
              >
                LET&apos;S
              </span>
              <div
                className="rounded-2xl overflow-hidden flex-shrink-0 relative"
                style={{ width: "clamp(100px, 14vw, 200px)", height: "clamp(70px, 9.5vw, 140px)" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=280&fit=crop"
                  alt="BTC Community"
                  className="w-full h-full object-cover"
                />
              </div>
              <span
                className="font-black text-zinc-900 select-none"
                style={{ fontSize: "clamp(48px, 8.5vw, 130px)", lineHeight: 0.9 }}
              >
                BUILD
              </span>
            </div>

            <div style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              <div
                className="font-black text-zinc-900 leading-none select-none"
                style={{ fontSize: "clamp(48px, 8.5vw, 130px)", lineHeight: 0.95 }}
              >
                BENGALURU
              </div>
            </div>

            <div style={{ fontFamily: "Space Grotesk, sans-serif" }}>
              <div
                className="font-black leading-none select-none"
                style={{
                  fontSize: "clamp(48px, 8.5vw, 130px)",
                  lineHeight: 0.95,
                  color: "transparent",
                  WebkitTextStroke: "2px #18181b",
                }}
              >
                TECH ECOSYSTEM.
              </div>
            </div>
          </div>

          <div className="lg:pt-8 flex-shrink-0 lg:max-w-xs">
            <p className="text-zinc-600 text-lg leading-relaxed mb-8">
              If building something remarkable in Bengaluru is your thing — you&apos;re in the right place. Join
              12,000+ founders, engineers, and investors who already are.
            </p>

            <Link
              to="/register"
              className="group inline-flex items-center gap-3 text-zinc-900 font-bold uppercase tracking-widest text-sm hover:gap-5 transition-all duration-300"
            >
              <span>JOIN THE COMMUNITY</span>
              <span className="text-lg transition-transform duration-300 group-hover:translate-x-2">→</span>
            </Link>

            <div className="flex items-center gap-6 mt-10 pt-10 border-t border-zinc-200">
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
                  className="text-zinc-400 hover:text-zinc-900 text-xs font-semibold uppercase tracking-widest transition-colors duration-200"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3 mt-16 pt-8 border-t border-zinc-200">
          {[
            { label: "Talent Board", href: "/app/talent" },
            { label: "Events", href: "/app/events" },
            { label: "Co-Founder Match", href: "/app/cofounder" },
            { label: "Fund", href: "/app/fund" },
            { label: "Mentorship", href: "/app/mentorship" },
            { label: "Forum", href: "/app/forum" },
            { label: "Marketplace", href: "/app/marketplace" },
            { label: "Gallery", href: "/gallery" },
            { label: "Media", href: "/media" },
            { label: "Contact", href: "#contact" },
          ].map((link) =>
            link.href.startsWith("/app") || link.href.startsWith("/media") || link.href.startsWith("/gallery") ? (
              <Link
                key={link.label}
                to={link.href}
                className="text-zinc-400 hover:text-zinc-900 text-xs font-semibold uppercase tracking-widest transition-colors duration-200"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="text-zinc-400 hover:text-zinc-900 text-xs font-semibold uppercase tracking-widest transition-colors duration-200"
              >
                {link.label}
              </a>
            )
          )}
        </div>
      </section>

      <PortfolioTicker />

      <div className="bg-black px-8 md:px-16 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-8">
          <span className="text-zinc-600 text-xs font-semibold uppercase tracking-[0.2em]">
            © 2026 BengaluruTech Community
          </span>
          <span className="text-zinc-600 text-xs uppercase tracking-widest hidden md:block">
            Bengaluru · Karnataka · India
          </span>
        </div>
        <div className="flex items-center gap-8">
          <a href="#privacy" className="text-zinc-700 hover:text-zinc-400 text-xs uppercase tracking-widest transition-colors">
            Privacy
          </a>
          <a href="#terms" className="text-zinc-700 hover:text-zinc-400 text-xs uppercase tracking-widest transition-colors">
            Terms
          </a>
          <span className="text-zinc-500 text-xs font-bold tracking-widest tabular-nums">
            IST <LiveClock />
          </span>
        </div>
      </div>
    </footer>
  );
}

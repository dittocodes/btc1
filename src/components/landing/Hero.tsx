import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });

  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.6], [0.55, 0.9]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.4], ["0px", "-60px"]);

  return (
    <section ref={heroRef} className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      <motion.div
        className="absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(135deg, #0a0118 0%, #1a0a35 25%, #0d0520 50%, #12022a 75%, #000000 100%)",
        }}
      >
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #7C3AED 0%, transparent 70%)",
            top: "10%",
            left: "20%",
          }}
          animate={{ x: [0, 80, -40, 0], y: [0, -60, 40, 0], scale: [1, 1.2, 0.9, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-[400px] h-[400px] rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, #4F46E5 0%, transparent 70%)",
            bottom: "20%",
            right: "25%",
          }}
          animate={{ x: [0, -60, 30, 0], y: [0, 50, -30, 0], scale: [1, 0.8, 1.1, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        />
      </motion.div>

      <motion.div
        className="absolute inset-0 z-10"
        style={{
          opacity: overlayOpacity,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(13,1,40,0.7) 60%, rgba(0,0,0,0.9) 100%)",
        }}
      />

      <div
        className="absolute inset-0 z-10 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      <motion.div className="relative z-20 text-center px-6 max-w-6xl mx-auto" style={{ y: contentY }}>
        <motion.div style={{ opacity: textOpacity, y: textY }}>
          <motion.h1
            className="font-black text-white leading-[0.9] mb-8 font-display"
            style={{
              fontSize: "clamp(48px, 9vw, 120px)",
              textShadow: "0 0 80px rgba(124,58,237,0.5)",
            }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.9, ease: [0.25, 0.4, 0.25, 1] }}
          >
            Where Bengaluru
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #A78BFA 0%, #7C3AED 40%, #60A5FA 80%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Builds Together
            </span>
          </motion.h1>

          <motion.p
            className="text-zinc-300 max-w-2xl mx-auto mb-12 leading-relaxed"
            style={{ fontSize: "clamp(16px, 2.2vw, 22px)" }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            The platform powering{" "}
            <span className="text-violet-300 font-semibold">12,000+ founders, engineers, investors,</span> and
            builders shaping India&apos;s Silicon Valley.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            <a
              href="/register"
              className="group px-8 py-4 rounded-xl font-bold text-white text-lg relative overflow-hidden transition-all duration-300"
              style={{
                background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                boxShadow: "0 0 40px rgba(124,58,237,0.5)",
              }}
            >
              <span className="relative z-10">Join the Community</span>
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: "linear-gradient(135deg, #8B5CF6, #7C3AED)" }}
              />
            </a>
            <a
              href="#about"
              className="px-8 py-4 rounded-xl font-bold text-white text-lg border border-white/20 backdrop-blur-sm hover:bg-white/10 hover:border-white/40 transition-all duration-300"
            >
              Explore the Platform
            </a>
          </motion.div>

          <motion.div
            className="flex flex-wrap items-center justify-center gap-6 md:gap-8 mt-16 pt-8 border-t border-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            {[
              { number: "12,847+", label: "Members" },
              { number: "634", label: "Startups" },
              { number: "247", label: "Events" },
              { number: "₹87Cr+", label: "Facilitated" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-white font-bold text-xl md:text-2xl font-display">{stat.number}</div>
                <div className="text-zinc-500 text-xs md:text-sm uppercase tracking-widest mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

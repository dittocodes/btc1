import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const BENGALURU_IMAGES = [
  "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=1200&h=800&fit=crop",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&h=800&fit=crop",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&h=800&fit=crop",
];

function ClippedLetter({
  letter,
  clipId,
  imageSrc,
  alt,
}: {
  letter: string;
  clipId: string;
  imageSrc: string;
  alt: string;
}) {
  return (
    <div className="relative flex-shrink-0" style={{ height: "clamp(160px, 28vw, 380px)" }}>
      <svg className="absolute w-0 h-0" aria-hidden>
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <text y="0.85" fontSize="1" fontFamily="Space Grotesk, sans-serif" fontWeight="900">
              {letter}
            </text>
          </clipPath>
        </defs>
      </svg>
      <div
        className="h-full aspect-[0.75/1] overflow-hidden"
        style={{ clipPath: `url(#${clipId})`, WebkitClipPath: `url(#${clipId})` }}
      >
        <img src={imageSrc} alt={alt} className="w-full h-full object-cover" loading="lazy" />
      </div>
    </div>
  );
}

export function BTCIdentity() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.6, 1, 1, 0.8]);
  const opacity = useTransform(scrollYProgress, [0, 0.15, 0.8, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.3], [80, 0]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden py-20 bg-white"
    >
      <motion.div className="relative w-full max-w-7xl mx-auto px-4" style={{ scale, opacity, y }}>
        <div className="flex items-center justify-center gap-2 md:gap-4 relative">
          <ClippedLetter letter="B" clipId="clip-B" imageSrc={BENGALURU_IMAGES[0]} alt="Bengaluru skyline" />
          <ClippedLetter letter="T" clipId="clip-T" imageSrc={BENGALURU_IMAGES[1]} alt="Tech workspace" />
          <ClippedLetter letter="C" clipId="clip-C" imageSrc={BENGALURU_IMAGES[2]} alt="Modern Bengaluru" />
        </div>

        <div className="mt-4 flex items-center justify-center">
          <div
            className="font-black uppercase text-transparent bg-clip-text w-full text-center font-display"
            style={{
              fontSize: "clamp(18px, 5vw, 72px)",
              backgroundImage: `url(${BENGALURU_IMAGES[3]})`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              backgroundSize: "cover",
              backgroundPosition: "center",
              letterSpacing: "-0.02em",
            }}
          >
            BENGALURUTECH COMMUNITY
          </div>
        </div>
      </motion.div>

      <motion.p className="mt-8 text-zinc-500 text-center text-lg max-w-xl mx-auto px-4" style={{ opacity }}>
        The heartbeat of India&apos;s Silicon Valley.
        <br />
        12,000+ builders, one community.
      </motion.p>
    </section>
  );
}

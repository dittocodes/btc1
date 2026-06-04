import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";

const COMMUNITY_PHOTOS = [
  { src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=500&fit=crop", x: "8%", y: "5%", w: 180, h: 220, rotate: -8 },
  { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop", x: "25%", y: "3%", w: 150, h: 190, rotate: 5 },
  { src: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=500&fit=crop", x: "62%", y: "2%", w: 160, h: 210, rotate: -4 },
  { src: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&h=500&fit=crop", x: "78%", y: "8%", w: 170, h: 200, rotate: 7 },
  { src: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=500&fit=crop", x: "5%", y: "55%", w: 155, h: 195, rotate: 6 },
  { src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=500&fit=crop", x: "80%", y: "50%", w: 165, h: 210, rotate: -6 },
  { src: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=500&fit=crop", x: "20%", y: "68%", w: 145, h: 185, rotate: 4 },
  { src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=500&fit=crop", x: "68%", y: "65%", w: 155, h: 200, rotate: -5 },
];

const ROTATING_TEXTS = [
  "Not just more developers.",
  "Not just more startups.",
  "Not just more investors.",
  "The entire tech ecosystem.",
  "Bengaluru, united.",
];

export function WhoWeAre() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });

  const textIndex = useTransform(scrollYProgress, [0.1, 0.3, 0.5, 0.7, 0.9], [0, 1, 2, 3, 4]);
  const photoY = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const contentOpacity = useTransform(scrollYProgress, [0.05, 0.2, 0.8, 0.95], [0, 1, 1, 0]);

  const [textIdx, setTextIdx] = useState(0);

  useMotionValueEvent(textIndex, "change", (v) => {
    setTextIdx(Math.min(ROTATING_TEXTS.length - 1, Math.max(0, Math.floor(v))));
  });

  return (
    <section id="who-we-are" ref={sectionRef} className="relative min-h-[200vh] bg-[#111111]">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />

        <motion.div className="absolute inset-0 hidden md:block" style={{ y: photoY }}>
          {COMMUNITY_PHOTOS.map((photo, i) => (
            <motion.div
              key={i}
              className="absolute overflow-hidden rounded-2xl"
              style={{
                left: photo.x,
                top: photo.y,
                width: photo.w,
                height: photo.h,
                rotate: photo.rotate,
              }}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1, transition: { delay: i * 0.1, duration: 0.7, ease: "easeOut" } }}
              animate={{
                y: [0, -10 + (i % 3) * 5, 0],
                rotate: [photo.rotate, photo.rotate + 2, photo.rotate],
                transition: {
                  duration: 6 + i * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.3,
                },
              }}
            >
              <img
                src={photo.src}
                alt=""
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 opacity-70 hover:opacity-100"
                loading="lazy"
              />
            </motion.div>
          ))}
        </motion.div>

        <motion.div className="relative z-10 text-center px-6 max-w-5xl mx-auto" style={{ opacity: contentOpacity }}>
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-8 h-px bg-violet-400" />
            <span className="text-violet-400 text-sm font-semibold uppercase tracking-widest">Who we are</span>
            <div className="w-8 h-px bg-violet-400" />
          </div>

          <div className="relative" style={{ minHeight: "clamp(80px, 15vw, 180px)" }}>
            {ROTATING_TEXTS.map((text, i) => (
              <motion.h2
                key={text}
                className="absolute inset-0 flex items-center justify-center font-black text-white leading-[0.9] text-center font-display"
                style={{ fontSize: "clamp(32px, 6.5vw, 90px)" }}
                initial={{ opacity: 0, y: 40 }}
                animate={
                  textIdx === i
                    ? { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
                    : { opacity: 0, y: -30, transition: { duration: 0.4, ease: "easeIn" } }
                }
              >
                {text}
              </motion.h2>
            ))}
          </div>

          <motion.p
            className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto mt-8 leading-relaxed"
            animate={textIdx === ROTATING_TEXTS.length - 1 ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            12,000+ founders, engineers, investors, designers, mentors, and students. One platform. One city. One
            mission.
          </motion.p>
        </motion.div>

        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-20">
          {ROTATING_TEXTS.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                textIdx === i ? "bg-violet-400 scale-125" : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const TECH_SYMBOLS = [
  "{ }", "</>", "⌘", "#", "@", "∑", "∞", "⚡", "◈", "⊕", "▲", "●",
  "JS", "TS", "PY", "GO", "K8s", "API", "₹", "🚀", "⚙", "◎", "▽", "◉",
  "01", "10", "{}", "[]", "//", "##", "&&", "||", ">_", "npm", "git", "fn()",
];

const COLORS = [
  "#7C3AED", "#6D28D9", "#A78BFA", "#C4B5FD", "#8B5CF6",
  "#4F46E5", "#818CF8", "#E879F9", "#34D399", "#60A5FA",
];

interface FloatingSymbol {
  id: number;
  symbol: string;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  delay: number;
}

interface IntroLoaderProps {
  canExit: boolean;
  onAnimationExitReady: () => void;
}

export function IntroLoader({ canExit, onAnimationExitReady }: IntroLoaderProps) {
  const [phase, setPhase] = useState<"scatter" | "converge" | "btc" | "wordmark" | "exit">("scatter");
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const wordmarkReachedRef = useRef(false);

  const [symbols] = useState<FloatingSymbol[]>(() =>
    TECH_SYMBOLS.map((symbol, i) => ({
      id: i,
      symbol,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 12 + Math.random() * 20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * 360,
      delay: Math.random() * 0.8,
    })),
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(false);
      onAnimationExitReady();
      return;
    }

    const t1 = setTimeout(() => setPhase("converge"), 1200);
    const t2 = setTimeout(() => setPhase("btc"), 2000);
    const t3 = setTimeout(() => {
      wordmarkReachedRef.current = true;
      setPhase("wordmark");
    }, 2600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onAnimationExitReady]);

  useEffect(() => {
    if (!canExit || !wordmarkReachedRef.current || phase === "exit") return;
    setPhase("exit");
  }, [canExit, phase]);

  const handleExitComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setVisible(false);
    onAnimationExitReady();
  };

  useEffect(() => {
    if (phase !== "exit") return;
    const fallback = setTimeout(handleExitComplete, 900);
    return () => clearTimeout(fallback);
  }, [phase]);

  if (!visible) return null;

  return (
    <motion.div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(ellipse at center, #1a0a2e 0%, #0d0118 50%, #000000 100%)" }}
      animate={phase === "exit" ? { y: "-100%", opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (phase === "exit") handleExitComplete();
      }}
    >
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(rgba(124,58,237,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.3) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />

          {symbols.map((sym) => (
            <motion.div
              key={sym.id}
              className="absolute font-mono font-bold select-none pointer-events-none"
              style={{ color: sym.color, fontSize: sym.size, left: `${sym.x}%`, top: `${sym.y}%` }}
              initial={{ opacity: 0, scale: 0, rotate: sym.rotation }}
              animate={
                phase === "scatter"
                  ? {
                      opacity: [0, 0.9, 0.7],
                      scale: [0, 1.2, 1],
                      rotate: [sym.rotation, sym.rotation + 20, sym.rotation],
                      x: [(Math.random() - 0.5) * 60, 0],
                      y: [(Math.random() - 0.5) * 60, 0],
                      transition: { delay: sym.delay, duration: 0.6, ease: "backOut" },
                    }
                  : phase === "converge"
                    ? {
                        opacity: [0.7, 0.3, 0],
                        scale: [1, 0.5, 0],
                        x: `calc(50vw - ${sym.x}vw)`,
                        y: `calc(50vh - ${sym.y}vh)`,
                        transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] },
                      }
                    : { opacity: 0 }
              }
            >
              {sym.symbol}
            </motion.div>
          ))}

          <div className="relative z-10 flex flex-col items-center">
            <div className="flex items-end gap-2 md:gap-4">
              {"BTC".split("").map((letter, i) => (
                <motion.span
                  key={`${letter}-${i}`}
                  className="font-black leading-none select-none font-display"
                  style={{
                    fontSize: "clamp(80px, 20vw, 200px)",
                    background: "linear-gradient(135deg, #ffffff 0%, #C4B5FD 40%, #7C3AED 70%, #4F46E5 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    filter: "drop-shadow(0 0 40px rgba(124,58,237,0.8))",
                  }}
                  initial={{ opacity: 0, y: 60, scale: 0.3 }}
                  animate={
                    phase === "btc" || phase === "wordmark" || phase === "exit"
                      ? {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          transition: { delay: i * 0.12, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] },
                        }
                      : { opacity: 0 }
                  }
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            <motion.div
              className="mt-4 overflow-hidden"
              initial={{ opacity: 0, height: 0 }}
              animate={
                phase === "wordmark" || phase === "exit"
                  ? { opacity: 1, height: "auto", transition: { duration: 0.5, ease: "easeOut", delay: 0.2 } }
                  : {}
              }
            >
              <motion.p
                className="text-center font-semibold tracking-[0.4em] text-violet-300 uppercase font-display"
                style={{ fontSize: "clamp(11px, 2vw, 16px)" }}
                initial={{ opacity: 0, letterSpacing: "0.1em" }}
                animate={
                  phase === "wordmark" || phase === "exit"
                    ? { opacity: 1, letterSpacing: "0.4em", transition: { duration: 0.6, ease: "easeOut", delay: 0.3 } }
                    : {}
                }
              >
                BengaluruTech Community
              </motion.p>
            </motion.div>

            <motion.div
              className="mt-8 w-48 h-0.5 rounded-full overflow-hidden bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #7C3AED, #C4B5FD)" }}
                initial={{ width: "0%" }}
                animate={{ width: "100%", transition: { duration: 3, ease: "easeInOut" } }}
              />
            </motion.div>
          </div>

          <div
            className="absolute bottom-0 left-0 right-0 h-32 opacity-20"
            style={{
              background: "linear-gradient(to top, #7C3AED22, transparent)",
              maskImage: "linear-gradient(to top, black 0%, transparent 100%)",
            }}
          />
    </motion.div>
  );
}

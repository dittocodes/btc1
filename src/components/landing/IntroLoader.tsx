import { useEffect, useRef, useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

const TECH_SYMBOLS = [
  "{ }", "</>", "⌘", "∞", "⚡", "JS", "TS", "PY", "API", "₹", "🚀", "fn()",
];

const COLORS = ["#7C3AED", "#A78BFA", "#8B5CF6", "#818CF8", "#C4B5FD", "#60A5FA"];

type Phase = "scatter" | "converge" | "btc" | "wordmark" | "exit";

interface FloatingSymbol {
  id: number;
  symbol: string;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  delay: number;
  scatterX: number;
  scatterY: number;
}

interface IntroLoaderProps {
  canExit: boolean;
  onAnimationExitReady: () => void;
}

export function IntroLoader({ canExit, onAnimationExitReady }: IntroLoaderProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("scatter");
  const [visible, setVisible] = useState(true);
  const completedRef = useRef(false);
  const wordmarkReachedRef = useRef(false);

  const symbols = useMemo<FloatingSymbol[]>(
    () =>
      TECH_SYMBOLS.map((symbol, i) => ({
        id: i,
        symbol,
        x: 8 + Math.random() * 84,
        y: 8 + Math.random() * 84,
        size: 14 + Math.random() * 14,
        color: COLORS[i % COLORS.length],
        rotation: Math.random() * 40 - 20,
        delay: i * 0.04,
        scatterX: (Math.random() - 0.5) * 48,
        scatterY: (Math.random() - 0.5) * 48,
      })),
    [],
  );

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      onAnimationExitReady();
      return;
    }

    const t1 = window.setTimeout(() => setPhase("converge"), 900);
    const t2 = window.setTimeout(() => setPhase("btc"), 1500);
    const t3 = window.setTimeout(() => {
      wordmarkReachedRef.current = true;
      setPhase("wordmark");
    }, 2000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onAnimationExitReady, reducedMotion]);

  useEffect(() => {
    if (!canExit || !wordmarkReachedRef.current || phase === "exit") return;
    setPhase("exit");
  }, [canExit, phase]);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setVisible(false);
    onAnimationExitReady();
  };

  useEffect(() => {
    if (phase !== "exit") return;
    const fallback = window.setTimeout(finish, 700);
    return () => window.clearTimeout(fallback);
  }, [phase]);

  if (!visible) return null;

  const showSymbols = phase === "scatter" || phase === "converge";
  const showBtc = phase === "btc" || phase === "wordmark" || phase === "exit";
  const showWordmark = phase === "wordmark" || phase === "exit";

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at center, #1a0a2e 0%, #0d0118 50%, #000000 100%)",
        contain: "strict",
        willChange: phase === "exit" ? "opacity" : "auto",
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "exit" ? 0 : 1 }}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => {
        if (phase === "exit") finish();
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(124,58,237,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {showSymbols &&
        symbols.map((sym) => (
          <motion.span
            key={sym.id}
            className="pointer-events-none absolute select-none font-mono font-bold"
            style={{
              color: sym.color,
              fontSize: sym.size,
              left: `${sym.x}%`,
              top: `${sym.y}%`,
              willChange: "transform, opacity",
            }}
            initial={{ opacity: 0, scale: 0.6, x: sym.scatterX, y: sym.scatterY, rotate: sym.rotation }}
            animate={
              phase === "scatter"
                ? {
                    opacity: 0.75,
                    scale: 1,
                    x: 0,
                    y: 0,
                    rotate: sym.rotation,
                  }
                : {
                    opacity: 0,
                    scale: 0.4,
                    x: `calc(50vw - ${sym.x}vw - 50%)`,
                    y: `calc(50vh - ${sym.y}vh - 50%)`,
                  }
            }
            transition={{
              delay: phase === "scatter" ? sym.delay : 0,
              duration: phase === "scatter" ? 0.5 : 0.55,
              ease: phase === "scatter" ? "easeOut" : [0.4, 0, 0.2, 1],
            }}
          >
            {sym.symbol}
          </motion.span>
        ))}

      <div className="relative z-10 flex flex-col items-center px-6">
        <div className="flex items-end gap-2 md:gap-4">
          {"BTC".split("").map((letter, i) => (
            <motion.span
              key={letter}
              className="font-display select-none font-black leading-none"
              style={{
                fontSize: "clamp(80px, 20vw, 200px)",
                background: "linear-gradient(135deg, #ffffff 0%, #C4B5FD 40%, #7C3AED 70%, #4F46E5 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
              initial={false}
              animate={
                showBtc
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 24, scale: 0.92 }
              }
              transition={{
                delay: showBtc ? i * 0.08 : 0,
                duration: 0.45,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            >
              {letter}
            </motion.span>
          ))}
        </div>

        <motion.p
          className="mt-4 text-center font-display text-xs font-semibold uppercase tracking-[0.35em] text-violet-300 md:text-sm"
          initial={false}
          animate={showWordmark ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          BengaluruTech Community
        </motion.p>

        <div className="mt-8 h-0.5 w-48 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #7C3AED, #C4B5FD)" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.8, ease: "linear" }}
          />
        </div>
      </div>
    </motion.div>
  );
}

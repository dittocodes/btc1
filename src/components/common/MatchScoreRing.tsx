interface MatchScoreRingProps {
  score: number;
  size?: number;
  className?: string;
}

export function MatchScoreRing({ score, size = 48, className = "" }: MatchScoreRingProps) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - score / 100);
  const color = score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#71717a";

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="20" cy="20" r={radius} fill="none" stroke="#e4e4e7" strokeWidth="3" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-zinc-800">{score}%</span>
    </div>
  );
}

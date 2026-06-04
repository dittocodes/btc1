import { cn } from "@/lib/utils";

const radius = 18;
const circumference = 2 * Math.PI * radius;

export function MatchBadge({ score, className, size = 44 }: { score: number; className?: string; size?: number }) {
  const strokeDashoffset = circumference * (1 - score / 100);
  const color = score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#71717a";

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
      title={`${score}% match`}
    >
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

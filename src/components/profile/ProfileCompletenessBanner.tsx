import { Link } from "react-router-dom";
import { calculateCompleteness } from "@/services/profileCompleteness";
import type { User } from "@/mocks/users";
import { Button } from "@/components/ui/button";

export function ProfileCompletenessBanner({ user, isOwn }: { user: User; isOwn: boolean }) {
  if (!isOwn) return null;
  const { score, items } = calculateCompleteness(user);
  if (score >= 100) return null;

  const missing = items.filter((i) => !i.completed);
  const nextBadge = score < 50 ? 50 : score < 75 ? 75 : 100;
  const pointsToNext = Math.max(0, nextBadge - score);

  return (
    <div className="btc-card border-violet-200 bg-violet-50/40 mb-6">
      <p className="text-sm font-semibold text-zinc-900">Complete your profile to unlock all BTC features</p>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 h-2 bg-zinc-200 rounded-full overflow-hidden">
          <div className="h-full bg-violet-600 rounded-full transition-all duration-500" style={{ width: `${score}%` }} />
        </div>
        <span className="text-sm font-bold text-violet-700">{score}%</span>
      </div>
      <p className="text-xs text-zinc-600 mt-2">{pointsToNext} points to next badge ({nextBadge}%)</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {missing.slice(0, 4).map((m) => (
          <li key={m.field}>
            <Link to={`/app/settings#profile`} className="text-xs text-violet-600 hover:underline">
              + {m.label}
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild size="sm" className="mt-3">
        <Link to="/app/settings#profile">Complete Profile</Link>
      </Button>
    </div>
  );
}

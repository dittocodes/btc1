import { Link } from "react-router-dom";
import { Lock } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { calculateCompleteness } from "@/services/profileCompleteness";
import type { User } from "@/mocks/users";

interface AccessGateProps {
  user: User;
  featureName: string;
  minPercent: number;
  children: React.ReactNode;
}

const openAccess = import.meta.env.VITE_OPEN_ACCESS === "true";

export function AccessGate({ user, featureName, minPercent, children }: AccessGateProps) {
  const { score, items } = calculateCompleteness(user);
  if (openAccess || score >= minPercent) return <>{children}</>;

  const missing = items.filter((i) => !i.completed).slice(0, 4);

  return (
    <div className="relative">
      <div className="opacity-30 pointer-events-none blur-[1px]">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center p-6 bg-white/80 backdrop-blur-sm rounded-xl z-10">
        <div className="max-w-md text-center space-y-4">
          <Lock size={48} className="mx-auto text-violet-300" weight="regular" aria-hidden />
          <h2 className="text-xl font-bold text-zinc-900">Unlock {featureName}</h2>
          <p className="text-sm text-zinc-600">Complete your profile to access this</p>
          <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
            <div className="h-full bg-violet-600 rounded-full transition-all" style={{ width: `${score}%` }} />
          </div>
          <p className="text-xs text-zinc-500">{score}% complete · need {minPercent}%</p>
          <ul className="text-left text-xs text-zinc-600 space-y-1">
            {missing.map((m) => (
              <li key={m.field}>· {m.label}</li>
            ))}
          </ul>
          <Button asChild>
            <Link to="/app/settings#profile">Complete Profile Now</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

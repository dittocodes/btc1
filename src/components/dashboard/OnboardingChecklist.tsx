import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Circle } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { calculateCompleteness } from "@/services/profileCompleteness";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";
import { toast } from "sonner";

const ITEMS = [
  { id: "approved", label: "Account approved", done: true, to: null },
  { id: "profile", label: "Complete your profile", to: "/app/settings#profile" },
  { id: "linkedin", label: "Connect LinkedIn", to: "/app/settings#accounts" },
  { id: "github", label: "Connect GitHub", to: "/app/settings#accounts", roles: ["developer", "designer", "student"] },
  { id: "talent", label: "Browse the Talent Board", to: "/app/talent" },
  { id: "forum", label: "Join a Forum channel", to: "/app/forum" },
  { id: "events", label: "RSVP to an event", to: "/app/events" },
  { id: "connect", label: "Connect with a co-founder or mentor", to: "/app/cofounder" },
];

export function OnboardingChecklist() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem("btc-onboarding-done") === "1");
  const { score } = calculateCompleteness(user);

  const checks: Record<string, boolean> = {
    approved: true,
    profile: score >= 70,
    linkedin: !!user.links?.linkedin,
    github: !!user.links?.github,
    talent: localStorage.getItem("btc-visited-talent") === "1",
    forum: localStorage.getItem("btc-visited-forum") === "1",
    events: localStorage.getItem("btc-rsvp-event") === "1",
    connect: localStorage.getItem("btc-connected") === "1",
  };

  const visible = ITEMS.filter((i) => !i.roles || i.roles.includes(user.role));
  const doneCount = visible.filter((i) => checks[i.id] ?? i.done).length;
  const pct = Math.round((doneCount / visible.length) * 100);

  if (dismissed || pct === 100) {
    if (pct === 100 && !dismissed) {
      localStorage.setItem("btc-onboarding-done", "1");
    }
    return null;
  }

  const finish = () => {
    confetti({ particleCount: 80, spread: 70 });
    toast.success("You're all set! Welcome to BTC.");
    localStorage.setItem("btc-onboarding-done", "1");
    setDismissed(true);
  };

  return (
    <div className="btc-card border-violet-200 bg-violet-50/30">
      <div className="flex justify-between items-start gap-2">
        <div>
          <h3 className="font-semibold text-zinc-900">Getting Started</h3>
          <p className="text-xs text-zinc-600 mt-0.5">{pct}% complete</p>
        </div>
        <button type="button" className="text-xs text-zinc-500 hover:text-zinc-800" onClick={() => setDismissed(true)}>
          Dismiss
        </button>
      </div>
      <div className="mt-2 h-1.5 bg-zinc-200 rounded-full overflow-hidden">
        <div className="h-full bg-violet-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-4 space-y-2">
        {visible.map((item) => {
          const done = checks[item.id] ?? item.done;
          return (
            <li key={item.id} className="flex items-center gap-2 text-sm">
              {done ? (
                <CheckCircle size={18} className="text-green-600 shrink-0" weight="fill" aria-hidden />
              ) : (
                <Circle size={18} className="text-zinc-300 shrink-0" aria-hidden />
              )}
              {item.to && !done ? (
                <Link to={item.to} className={done ? "line-through text-zinc-500" : "text-violet-700 hover:underline"}>
                  {item.label}
                </Link>
              ) : (
                <span className={done ? "line-through text-zinc-500" : "text-zinc-800"}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ul>
      {pct === 100 && (
        <Button className="mt-4 w-full" onClick={finish}>
          Finish onboarding
        </Button>
      )}
    </div>
  );
}

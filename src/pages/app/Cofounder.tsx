import { Link } from "react-router-dom";
import { useCofounderMatches } from "@/hooks/domainQueries";
import { cofounderApi } from "@/api/domains";
import type { CofounderMatch } from "@/mocks/cofounders";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";
import { getUserSafe, profilePath, userInitial } from "@/lib/userUtils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, ArrowRight, X, Heart } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AccessGate } from "@/components/common/AccessGate";
import { notify } from "@/lib/notificationEvents";
import { useNotifications } from "@/contexts/NotificationsContext";
import { toast } from "sonner";

function safeMatchList(matches: CofounderMatch[] | undefined): CofounderMatch[] {
  if (!Array.isArray(matches)) return [];
  return matches.filter((m) => m?.userId).map((m) => ({
    ...m,
    score: m.score ?? 0,
    youBring: Array.isArray(m.youBring) ? m.youBring : [],
    theyBring: Array.isArray(m.theyBring) ? m.theyBring : [],
    sharedInterests: Array.isArray(m.sharedInterests) ? m.sharedInterests : [],
  }));
}

function CompatRing({ score }: { score: number }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;
  return (
    <div className="relative h-24 w-24">
      <svg className="h-24 w-24 -rotate-90">
        <circle cx="48" cy="48" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle cx="48" cy="48" r={r} fill="none" stroke="hsl(var(--primary))" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} className="transition-all" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center flex-col">
        <div className="text-2xl font-bold">{score}</div>
        <div className="text-[9px] uppercase tracking-wider text-muted-foreground">match</div>
      </div>
    </div>
  );
}

export default function Cofounder() {
  const { user } = useAuth();
  const { push } = useNotifications();
  const { matches: cofounderMatches } = useCofounderMatches();
  const [stack, setStack] = useState(() => safeMatchList(cofounderMatches));
  const [connected, setConnected] = useState<Set<string>>(new Set());
  useEffect(() => setStack(safeMatchList(cofounderMatches)), [cofounderMatches]);
  const safeStack = Array.isArray(stack) ? stack : [];
  const skip = (matchId: string, userId: string) => {
    if (featureFlags.USE_API_COFUNDER && hasAuthToken() && !isDemoMode) {
      void cofounderApi.skip(matchId).catch(() => undefined);
    }
    setStack((s) => safeMatchList(s).filter((m) => m.userId !== userId));
  };
  const matchKey = (m: (typeof stack)[number]) => m.id ?? m.userId;
  const connect = (matchId: string, name: string) => {
    if (featureFlags.USE_API_COFUNDER && hasAuthToken() && !isDemoMode) {
      void cofounderApi.match(matchId).catch(() => undefined);
    }
    setConnected((s) => new Set(s).add(matchId));
    notify(push, { type: "cofounder_connect", name, actorId: matchId });
    toast.success(`Connection request sent to ${name}. You'll be notified when they respond.`);
    localStorage.setItem("btc-connected", "1");
  };

  const body = (
    <div className="container-wide py-8 space-y-6">
      <header>
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-primary">AI-curated · Recommended for you</div>
        <h1 className="text-3xl font-bold tracking-tight mt-1">Co-Founder Match</h1>
        <p className="text-muted-foreground mt-1">{safeStack.length} highly-compatible profiles based on your skills, interests, and goals.</p>
      </header>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filter</span>
        {["Technical", "Business", "Designer", "Bengaluru", "Remote-OK"].map((f) => (
          <button key={f} className="text-xs h-8 px-3 rounded-full border hover:bg-muted">{f}</button>
        ))}
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        {safeStack.map((m, i) => {
          const u = getUserSafe(m.userId);
          return (
            <motion.div key={m.userId} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-6 hover:shadow-card-hover transition-shadow">
                <div className="flex items-start gap-5">
                  <Avatar className="h-20 w-20 ring-4 ring-primary/10"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{userInitial(u.name)}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-lg truncate">{u.name}</h3>
                        <div className="text-sm text-muted-foreground">{u.title}{u.company && ` · ${u.company}`}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><MapPin className="h-3 w-3" />{u.location}</div>
                      </div>
                      <CompatRing score={m.score} />
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mt-4 line-clamp-2">{u.bio}</p>

                {/* Complementarity */}
                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-primary/5 p-3">
                    <div className="font-semibold text-primary uppercase tracking-wider text-[10px] mb-1.5">You bring</div>
                    <ul className="space-y-1">
                      {(m.youBring ?? []).map((t) => <li key={t}>· {t}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-emerald/5 p-3">
                    <div className="font-semibold text-emerald uppercase tracking-wider text-[10px] mb-1.5">They bring</div>
                    <ul className="space-y-1">
                      {(m.theyBring ?? []).map((t) => <li key={t}>· {t}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground self-center mr-1">Shared</span>
                  {(m.sharedInterests ?? []).map((i) => <span key={i} className="text-[11px] rounded-full bg-secondary text-secondary-foreground px-2 py-0.5">{i}</span>)}
                </div>

                <div className="mt-5 flex gap-2">
                  <Button variant="outline" onClick={() => skip(matchKey(m), m.userId)}><X className="h-4 w-4" /> Skip</Button>
                  <Button
                    className="flex-1 bg-gradient-purple"
                    disabled={connected.has(m.userId)}
                    onClick={() => connect(m.userId, u.name)}
                  >
                    <Heart className="h-4 w-4" /> {connected.has(m.userId) ? "Interest Sent ✓" : "Connect"}
                  </Button>
                  <Button asChild variant="outline"><Link to={profilePath(u)}><ArrowRight className="h-4 w-4" /></Link></Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {safeStack.length === 0 && (
        <Card className="p-12 text-center">
          <div className="text-4xl">🎯</div>
          <h3 className="mt-3 font-semibold">No more matches today</h3>
          <p className="text-muted-foreground text-sm mt-1">Check back tomorrow — we re-rank daily.</p>
        </Card>
      )}
    </div>
  );

  return (
    <AccessGate user={user} featureName="Co-Founder Matching" minPercent={70}>
      {body}
    </AccessGate>
  );
}

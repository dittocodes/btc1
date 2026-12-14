import { Link } from "react-router-dom";
import { useMentorsList } from "@/hooks/domainQueries";
import { getUserSafe } from "@/lib/userUtils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Clock, CurrencyInr, CaretDown, Student } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useAI, getMatchedContent } from "@/contexts/AIContext";
import { useAuth } from "@/contexts/AuthContext";
import { AccessGate } from "@/components/common/AccessGate";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";
import { ListSkeleton } from "@/components/common/Skeletons";
import { loadPreviewAvailability } from "@/lib/mentorAvailability";
import { EmptyState } from "@/components/common/EmptyState";

export default function Mentorship() {
  const { mentors, isLoading } = useMentorsList();
  const { smartMatch } = useAI();
  const { user } = useAuth();
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const enriched = mentors.map((m) => {
      const previewAvail = loadPreviewAvailability(m.userId).availability;
      const availability = previewAvail.length ? previewAvail : m.availability;
      return { ...m, availability, tags: m.expertise };
    });
    return getMatchedContent(enriched, user, smartMatch, "mentor");
  }, [smartMatch, user, mentors]);
  const body = (
    <div className="container-wide py-8 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Mentorship</h1>
        <p className="text-muted-foreground mt-1">Book 1:1 sessions with senior operators. Pay per session, no subscriptions.</p>
        {smartMatch && (
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-primary">
            Recommended for you
          </div>
        )}
      </header>

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Student className="h-6 w-6" />}
          title="No mentors available"
          body="We're onboarding more mentors weekly. Check back soon."
        />
      ) : (
      <div className="space-y-4">
        {list.filter((m) => m.userId).map((m, i) => {
          const u = getUserSafe(m.userId);
          const isOpen = open === m.userId;
          return (
            <motion.div key={m.userId} layout layoutId={`mentor-${m.userId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Card className="overflow-hidden hover:shadow-card-hover transition-shadow">
                <div className="grid md:grid-cols-[200px,1fr,auto]">
                  <div className="p-6 flex md:flex-col items-center md:items-start gap-4 bg-gradient-to-br from-secondary to-primary/5">
                    <Avatar className="h-20 w-20 ring-4 ring-background"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                    <div>
                      <h3 className="font-bold">{u.name}</h3>
                      <div className="text-xs text-muted-foreground">{u.title}{u.company && ` · ${u.company}`}</div>
                      <div className="mt-2 flex items-center gap-1 text-xs">
                        <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                        <span className="font-semibold">{m.rating}</span>
                        <span className="text-muted-foreground">({m.sessions})</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-1.5">
                      {m.expertise.map((e) => <span key={e} className="text-[11px] rounded-full bg-primary/10 text-primary px-2.5 py-0.5 font-medium">{e}</span>)}
                    </div>
                    <p className="text-sm mt-3">{m.bio}</p>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Replies {m.responseTime}</span>
                      <span className="flex items-center gap-1">📅 {m.availability.join(", ")}</span>
                    </div>
                    <button onClick={() => setOpen(isOpen ? null : m.userId)} className="mt-3 text-xs text-primary font-medium inline-flex items-center gap-1">
                      {isOpen ? "Hide details" : "Show full bio"} <CaretDown className={cn("h-3.5 w-3.5 transition", isOpen && "rotate-180")} />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="mt-3 pt-3 border-t text-sm text-muted-foreground">
                            {u.bio}
                            <div className="mt-3 grid grid-cols-3 gap-3">
                              <div><div className="font-bold text-foreground">{m.sessions}</div><div className="text-xs">Sessions</div></div>
                              <div><div className="font-bold text-foreground">{m.rating}/5</div><div className="text-xs">Avg rating</div></div>
                              <div><div className="font-bold text-foreground">{u.reputation}</div><div className="text-xs">Reputation</div></div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="p-6 border-t md:border-t-0 md:border-l text-center md:min-w-[180px] flex flex-col justify-center items-center gap-2">
                    {smartMatch && <MatchScoreRing score={m._matchScore} size={48} />}
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">From</div>
                    <div className="text-2xl font-bold flex items-center justify-center"><CurrencyInr className="h-5 w-5" />{(m.pricePerHour ?? 0).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">per hour</div>
                    <Button asChild className="mt-2 bg-gradient-purple shadow-button">
                      <Link to={`/app/mentorship/${m.userId}/book`}>Book session</Link>
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
      )}
    </div>
  );

  return (
    <AccessGate user={user} featureName="Mentorship" minPercent={50}>
      {body}
    </AccessGate>
  );
}

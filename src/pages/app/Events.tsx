import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EventCategory } from "@/mocks/events";
import { useEventsList } from "@/hooks/domainQueries";
import { eventPath } from "@/lib/normalize/domains";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarBlank, MapPin, UsersThree, ArrowRight, CalendarX } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useAI, getMatchedContent } from "@/contexts/AIContext";
import { useAuth } from "@/contexts/AuthContext";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";
import { CardSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";

const CATEGORIES: (EventCategory | "All")[] = ["All", "Demo Day", "Workshop", "Meetup", "Hackathon", "Panel", "Office Hours"];
const TIME_PILLS = ["This week", "This month", "Free", "Online", "In-person"] as const;

export default function Events() {
  const { events, isLoading } = useEventsList();
  const { smartMatch } = useAI();
  const { user } = useAuth();
  const [cat, setCat] = useState<EventCategory | "All">("All");
  const [pills, setPills] = useState<string[]>([]);

  const safeEvents = useMemo(
    () => (Array.isArray(events) ? events : []).filter((e) => e && e.slug),
    [events],
  );
  const featured = safeEvents.find((e) => e.featured) ?? safeEvents[0];
  const list = useMemo(() => {
    let l = safeEvents.filter((e) => !e.featured);
    if (cat !== "All") l = l.filter((e) => e.category === cat);
    if (pills.includes("Free")) l = l.filter((e) => e.price === 0);
    if (pills.includes("Online")) l = l.filter((e) => e.online);
    if (pills.includes("In-person")) l = l.filter((e) => !e.online);
    const scored = getMatchedContent(l, user, smartMatch, "event");
    if (!smartMatch) scored.sort((a, b) => +new Date(a.date) - +new Date(b.date));
    return scored.filter((e) => e.slug);
  }, [cat, pills, smartMatch, user, safeEvents]);

  return (
    <div className="container-wide py-8 space-y-8">
      <Link
        to="/app/demoday/apply"
        className="block btc-card border-amber-400/50 bg-gradient-demo text-white overflow-hidden"
      >
        <div className="p-6 md:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-200">Demo Day #8</span>
            <h2 className="text-2xl font-bold mt-1">10 startups · VC judges · June 18</h2>
            <p className="text-white/80 text-sm mt-1 max-w-lg">Apply to present or join as audience. Blume, Accel, and Razorpay leaders on the panel.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="bg-white/10 text-white border-white/20">
              Apply to Present
            </Button>
            <Button className="bg-white text-violet-900 hover:bg-white/90">Join as Audience</Button>
          </div>
        </div>
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Events</h1>
          <p className="text-muted-foreground mt-1">{safeEvents.length} upcoming events in Bengaluru and online.</p>
        </div>
        <Button asChild className="bg-gradient-purple shadow-button"><Link to="/app/events/new">+ Host event</Link></Button>
      </header>

      {/* Featured banner */}
      {featured?.slug && (
      <Link to={eventPath(featured)} className="block group">
        <Card className="p-0 overflow-hidden hover:shadow-card-hover transition-shadow">
          <div className="grid md:grid-cols-[1fr,1fr]">
            <div className="p-8 md:p-12 relative text-primary-foreground" style={{ background: featured.cover }}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,hsl(0_0%_100%/0.2),transparent)]" />
              <div className="relative">
                <span className="inline-block text-[10px] uppercase tracking-widest font-bold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">⭐ Featured</span>
                <div className="text-7xl mt-6">{featured.emoji}</div>
                <h2 className="text-3xl md:text-4xl font-bold mt-4">{featured.title}</h2>
                <p className="text-white/80 mt-2 max-w-md">{featured.desc}</p>
                <Button className="mt-6 bg-white text-primary-deep hover:bg-white/90">View details <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="p-8 md:p-12 bg-card">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">When</div>
              <div className="font-semibold mt-1">{new Date(featured.date).toLocaleString("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</div>
              <div className="mt-6 text-xs uppercase tracking-wider text-muted-foreground">Where</div>
              <div className="font-semibold mt-1">{featured.location}</div>
              <div className="mt-6 text-xs uppercase tracking-wider text-muted-foreground">RSVPs</div>
              <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-purple" style={{ width: `${(featured.rsvpCount / featured.capacity) * 100}%` }} />
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{featured.rsvpCount} / {featured.capacity} seats filled</div>
            </div>
          </div>
        </Card>
      </Link>
      )}

      {/* Tabs */}
      <Tabs value={cat} onValueChange={(v) => setCat(v as any)}>
        <TabsList className="flex-wrap h-auto">
          {CATEGORIES.map((c) => <TabsTrigger key={c} value={c} className="data-[state=active]:bg-background">{c}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap gap-2">
        {TIME_PILLS.map((p) => {
          const on = pills.includes(p);
          return (
            <button key={p} onClick={() => setPills((cur) => (on ? cur.filter((x) => x !== p) : [...cur, p]))} className={cn("h-9 px-3 rounded-full text-xs font-medium border", on ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted")}>
              {p}
            </button>
          );
        })}
      </div>

      {smartMatch && (
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          Recommended for you · ranked by match
        </div>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={<CalendarX className="h-6 w-6" />}
          title="No events match"
          body="Try clearing filters or check back later — new events are posted weekly."
          action={<Button asChild className="bg-gradient-purple"><Link to="/app/events/new">+ Host event</Link></Button>}
        />
      ) : (
      <AnimatePresence mode="popLayout">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((e, i) => (
            e.slug ? (
            <motion.div
              key={e.id}
              layout
              layoutId={`event-${e.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={eventPath(e)} className="block">
                <Card className="overflow-hidden hover:shadow-card-hover transition-shadow group">
                  <div className="h-32 relative text-primary-foreground p-4 flex flex-col justify-between" style={{ background: e.cover }}>
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] uppercase tracking-wider font-bold bg-white/20 backdrop-blur px-2 py-0.5 rounded-full">{e.category}</span>
                      {e.price === 0 ? <span className="text-[10px] uppercase tracking-wider font-bold bg-emerald/90 px-2 py-0.5 rounded-full">Free</span> : <span className="text-[10px] font-bold bg-white/90 text-foreground px-2 py-0.5 rounded-full">₹{e.price}</span>}
                    </div>
                    <div className="text-4xl">{e.emoji}</div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-muted-foreground flex items-center gap-1"><CalendarBlank className="h-3 w-3" />{new Date(e.date).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</div>
                      {smartMatch && <MatchScoreRing score={e._matchScore} size={36} />}
                    </div>
                    <h3 className="font-semibold mt-1 group-hover:text-primary line-clamp-1">{e.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{e.desc}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{e.location}</span>
                      <span className="flex items-center gap-1"><UsersThree className="h-3 w-3" />{e.rsvpCount}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
            ) : null
          ))}
        </div>
      </AnimatePresence>
      )}
    </div>
  );
}

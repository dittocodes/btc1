import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ListingType, listings as allListings } from "@/mocks/jobs";
import { useTalentList } from "@/hooks/domainQueries";
import { useAI } from "@/contexts/AIContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TalentCard } from "@/components/talent/TalentCard";
import { ApplicationModal } from "@/components/talent/ApplicationModal";
import { motion, AnimatePresence } from "framer-motion";
import { MagnifyingGlass, Funnel, SquaresFour, List, Target, Suitcase, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDelayedLoading } from "@/hooks/use-delayed-loading";
import { CardSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { useNotifications } from "@/contexts/NotificationsContext";
import { notify } from "@/lib/notificationEvents";
import { calculateCompleteness } from "@/services/profileCompleteness";
import { talentApi } from "@/api/domains";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";
import type { Listing } from "@/mocks/jobs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const TYPE_META: Record<ListingType | "all", { label: string }> = {
  all: { label: "All" },
  job: { label: "Jobs" },
  internship: { label: "Internships" },
  collab: { label: "Collabs" },
  freelance: { label: "Freelance" },
};

const FILTERS = ["Remote", "Bengaluru", "Equity", "₹20L+", "0→1", "Senior"] as const;
const PAGE_SIZE = 12;

export default function Talent() {
  const { user } = useAuth();
  const { listings: sourceListings } = useTalentList();
  const { smartMatch } = useAI();
  const loading = useDelayedLoading(500);
  const [type, setType] = useState<ListingType | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const debouncedQ = useDebouncedValue(q, 300);
  const [sort, setSort] = useState<"newest" | "match" | "applied" | "expiring">("newest");
  const [page, setPage] = useState(0);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [applyListing, setApplyListing] = useState<Listing | null>(null);
  const { push } = useNotifications();

  const listings = sourceListings.length ? sourceListings : allListings;

  const filtered = useMemo(() => {
    let l = [...listings];
    if (type !== "all") l = l.filter((x) => x.type === type);
    if (debouncedQ) {
      const qq = debouncedQ.toLowerCase();
      l = l.filter(
        (x) =>
          x.title.toLowerCase().includes(qq) ||
          x.company.toLowerCase().includes(qq) ||
          x.tags.some((t) => t.toLowerCase().includes(qq)),
      );
    }
    for (const f of activeFilters) {
      const fl = f.toLowerCase();
      if (fl === "remote") l = l.filter((x) => x.remote);
      else if (fl === "bengaluru") l = l.filter((x) => x.location.toLowerCase().includes("bengaluru"));
      else if (fl === "equity") l = l.filter((x) => x.equity || x.comp.toLowerCase().includes("equity"));
      else if (fl.includes("20l")) l = l.filter((x) => x.comp.includes("35") || x.comp.includes("40") || x.comp.includes("55"));
      else l = l.filter((x) => x.tags.join(" ").toLowerCase().includes(fl) || x.desc.toLowerCase().includes(fl));
    }
    if (sort === "match" || smartMatch) l.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    else if (sort === "applied") l.sort((a, b) => b.applicants - a.applicants);
    else if (sort === "expiring") l.sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    else l.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    return l;
  }, [listings, type, debouncedQ, activeFilters, sort, smartMatch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSave = useCallback(
    async (id: string) => {
      const wasSaved = saved.has(id);
      setSaved((s) => {
        const n = new Set(s);
        if (n.has(id)) n.delete(id);
        else n.add(id);
        return n;
      });
      try {
        if (featureFlags.USE_API_TALENT && hasAuthToken() && !isDemoMode) {
          if (wasSaved) await talentApi.unsaveListing(id);
          else await talentApi.saveListing(id);
        }
      } catch {
        /* mock ok */
      }
      toast.success(wasSaved ? "Removed from saved" : "Saved to bookmarks");
    },
    [saved],
  );

  const onSubmitted = (listingId: string) => {
    setApplied((s) => new Set(s).add(listingId));
    const listing = listings.find((l) => l.id === listingId);
    if (listing) {
      notify(push, { type: "application", title: listing.title, company: listing.company, actorId: listing.posterId });
    }
  };

  const openApply = (listing: Listing) => {
    const { score } = calculateCompleteness(user);
    if (score < 60) {
      const proceed = window.confirm("Your profile is below 60%. Apply anyway?");
      if (!proceed) return;
    }
    setApplyListing(listing);
  };

  return (
    <div className="container-wide py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Talent Board</h1>
          <p className="text-zinc-600 mt-1">
            {filtered.length} opportunities
            {smartMatch && (
              <span className="inline-flex items-center gap-1 ml-2 text-violet-600 text-xs font-semibold">
                <Target size={14} aria-hidden /> Personalized for you
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/app/talent/manage">Manage applications</Link>
          </Button>
          <Button asChild>
            <Link to="/app/talent/new">+ Post a Role</Link>
          </Button>
        </div>
      </header>

      <Tabs value={type} onValueChange={(v) => { setType(v as ListingType | "all"); setPage(0); }}>
        <TabsList className="bg-zinc-100">
          {(Object.keys(TYPE_META) as (ListingType | "all")[]).map((t) => (
            <TabsTrigger key={t} value={t}>{TYPE_META[t].label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px] flex items-center gap-2 h-10 rounded-lg border border-zinc-200 bg-white px-4">
          <MagnifyingGlass className="text-zinc-400" size={18} aria-hidden />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(0); }}
            placeholder="Search role, company, skill…"
            className="bg-transparent flex-1 text-sm outline-none"
            aria-label="Search listings"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const on = activeFilters.includes(f);
            return (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setActiveFilters((cur) => (on ? cur.filter((x) => x !== f) : [...cur, f]));
                  setPage(0);
                }}
                className={cn(
                  "h-9 px-3 rounded-lg text-xs font-medium border inline-flex items-center gap-1 transition-colors",
                  on ? "bg-violet-600 text-white border-violet-600" : "bg-white border-zinc-200 hover:border-violet-200",
                )}
              >
                {f}
                {on && <X size={12} onClick={(e) => { e.stopPropagation(); setActiveFilters((c) => c.filter((x) => x !== f)); }} aria-label={`Clear ${f}`} />}
              </button>
            );
          })}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="btc-input w-auto h-10"
          aria-label="Sort listings"
        >
          <option value="newest">Newest</option>
          <option value="match">Match Score</option>
          <option value="applied">Most Applied</option>
          <option value="expiring">Expiring Soon</option>
        </select>
        <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5">
          <button type="button" onClick={() => setView("grid")} className={cn("h-9 w-9 rounded-md flex items-center justify-center", view === "grid" && "bg-zinc-100")} aria-label="Grid view">
            <SquaresFour size={18} />
          </button>
          <button type="button" onClick={() => setView("list")} className={cn("h-9 w-9 rounded-md flex items-center justify-center", view === "list" && "bg-zinc-100")} aria-label="List view">
            <List size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className={cn(view === "grid" ? "grid md:grid-cols-2 xl:grid-cols-3 gap-5" : "space-y-3")}>
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Suitcase}
          title="No opportunities match your filters"
          description="Try clearing a filter or post a new role."
          actionLabel="Post a Role"
          actionTo="/app/talent/new"
        />
      ) : (
        <>
          <AnimatePresence mode="popLayout">
            <div className={cn(view === "grid" ? "grid md:grid-cols-2 xl:grid-cols-3 gap-5" : "space-y-3")}>
              {paged.map((l, i) => (
                <motion.div key={l.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                  <TalentCard
                    listing={l}
                    showMatch={smartMatch}
                    saved={saved.has(l.id)}
                    applied={applied.has(l.id)}
                    onSave={() => void toggleSave(l.id)}
                    onApply={() => openApply(l)}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
          <div className="flex items-center justify-between pt-4 text-sm text-zinc-600">
            <span>
              Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length} results
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <ApplicationModal
        listing={applyListing}
        open={!!applyListing}
        onOpenChange={(o) => !o && setApplyListing(null)}
        onSubmitted={onSubmitted}
      />
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  applications,
  listings,
  myApplicationsMock,
  posterStages,
  type PosterStage,
  type MyApplication,
} from "@/mocks/jobs";
import { getUser } from "@/mocks/users";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";
import { TalentCard } from "@/components/talent/TalentCard";
import { ApplicationModal } from "@/components/talent/ApplicationModal";
import { ApplicantDetailPanel } from "@/components/talent/ApplicantDetailPanel";
import { EmptyState } from "@/components/common/EmptyState";
import { BookmarkSimple, Suitcase, ArrowLeft } from "@phosphor-icons/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Listing } from "@/mocks/jobs";

const APPLICANT_STAGE_COLORS: Record<string, string> = {
  Applied: "bg-zinc-200 text-zinc-700",
  Reviewed: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-violet-100 text-violet-700",
  Interview: "bg-amber-100 text-amber-700",
  Offered: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

const STAGES_FLOW = ["Applied", "Reviewed", "Shortlisted", "Interview", "Offered", "Rejected"];

function ApplicantProgressPill({ stage }: { stage: string }) {
  const idx = STAGES_FLOW.indexOf(stage);
  return (
    <div className="flex gap-0.5 flex-wrap">
      {STAGES_FLOW.slice(0, 5).map((s, i) => (
        <span
          key={s}
          className={cn(
            "text-[9px] px-1.5 py-0.5 rounded-full font-medium",
            i <= idx ? APPLICANT_STAGE_COLORS[s] ?? "bg-zinc-100" : "bg-zinc-50 text-zinc-400",
          )}
        >
          {s}
        </span>
      ))}
    </div>
  );
}

export default function TalentManage() {
  const { user } = useAuth();
  const myListings = listings.filter((l) => l.posterId === user.id || l.posterId === "u1");
  const hasPosted = myListings.length > 0;
  const [tab, setTab] = useState(hasPosted ? "pipeline" : "applications");
  const [activeListing, setActiveListing] = useState(myListings[0]?.id ?? "");
  const [board, setBoard] = useState(applications);
  const [myApps, setMyApps] = useState(myApplicationsMock);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set(["j3"]));
  const [applyListing, setApplyListing] = useState<Listing | null>(null);
  const [detailAppId, setDetailAppId] = useState<string | null>(null);
  const [withdrawId, setWithdrawId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredApps = useMemo(() => {
    let apps = myApps;
    if (statusFilter !== "all") apps = apps.filter((a) => a.stage === statusFilter);
    return [...apps].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  }, [myApps, statusFilter]);

  const savedListings = listings.filter((l) => savedIds.has(l.id));
  const pipelineApps = board.filter((a) => a.listingId === activeListing);
  const detailApp = board.find((a) => a.id === detailAppId);

  const withdraw = () => {
    if (!withdrawId) return;
    setMyApps((cur) => cur.filter((a) => a.id !== withdrawId));
    toast.success("Application withdrawn");
    setWithdrawId(null);
  };

  return (
    <div className="container-wide py-8 space-y-6">
      <Link to="/app/talent" className="text-sm text-zinc-600 hover:text-zinc-900 inline-flex items-center gap-1">
        <ArrowLeft size={16} aria-hidden /> Back to board
      </Link>
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Talent manage</h1>
        <p className="text-zinc-600 mt-1">Applications, saved listings, and hiring pipeline</p>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="applications">My Applications</TabsTrigger>
          <TabsTrigger value="saved">Saved Listings</TabsTrigger>
          {hasPosted && <TabsTrigger value="pipeline">My Listings</TabsTrigger>}
        </TabsList>

        <TabsContent value="applications" className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] btc-input"><SelectValue placeholder="Filter status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STAGES_FLOW.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {filteredApps.length === 0 ? (
            <EmptyState
              icon={Suitcase}
              title="No applications yet"
              description="Browse the Talent Board to find opportunities."
              actionLabel="Browse Talent Board"
              actionTo="/app/talent"
            />
          ) : (
            <div className="space-y-3">
              {filteredApps.map((app) => (
                <MyApplicationCard key={app.id} app={app} onWithdraw={() => setWithdrawId(app.id)} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved" className="mt-6">
          {savedListings.length === 0 ? (
            <EmptyState
              icon={BookmarkSimple}
              title="No saved listings"
              description="Save interesting opportunities to review them later."
              actionLabel="Browse Talent Board"
              actionTo="/app/talent"
            />
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {savedListings.map((l) => (
                <TalentCard
                  key={l.id}
                  listing={l}
                  saved
                  onSave={() => {
                    setSavedIds((s) => {
                      const n = new Set(s);
                      n.delete(l.id);
                      return n;
                    });
                    toast("Removed from saved");
                  }}
                  onApply={() => setApplyListing(l)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {hasPosted && (
          <TabsContent value="pipeline" className="mt-6 space-y-6">
            <div className="flex flex-wrap gap-2">
              {myListings.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveListing(l.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm border",
                    activeListing === l.id ? "border-violet-500 bg-violet-50 text-violet-700" : "border-zinc-200",
                  )}
                >
                  {l.logo} {l.title}
                </button>
              ))}
            </div>
            <div className="btc-card">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-zinc-500">Views</span><div className="font-bold">1,240</div></div>
                <div><span className="text-zinc-500">Applications</span><div className="font-bold">{pipelineApps.length}</div></div>
                <div><span className="text-zinc-500">Apply rate</span><div className="font-bold">4.2%</div></div>
                <div><span className="text-zinc-500">Avg match</span><div className="font-bold">82%</div></div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary">Boost Listing</Button>
                <Button size="sm" variant="outline">Edit Listing</Button>
                <Button size="sm" variant="outline">Duplicate</Button>
                <Button size="sm" variant="destructive">Close Listing</Button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {posterStages.map((stage) => {
                const items = pipelineApps.filter((a) => a.stage === stage || (stage === "New" && a.stage === "New"));
                return (
                  <div key={stage} className="rounded-xl bg-zinc-50 border border-zinc-200 p-3 min-h-[120px]">
                    <div className="flex justify-between mb-2">
                      <h3 className="text-xs font-semibold uppercase text-zinc-600">{stage}</h3>
                      <span className="text-[10px] text-zinc-400">{items.length}</span>
                    </div>
                    <div className="space-y-2">
                      {items.map((a) => {
                        const u = getUser(a.applicantId);
                        const score = a.matchScore ?? 70;
                        return (
                          <div
                            key={a.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setDetailAppId(a.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setDetailAppId(a.id);
                              }
                            }}
                            className="w-full text-left btc-card p-2 shadow-none hover:shadow-sm cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <img src={u.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold truncate">{u.name}</div>
                                <div className="text-[10px] text-zinc-500 truncate">{u.title}</div>
                              </div>
                              <MatchScoreRing score={score} size={36} />
                            </div>
                            {a.skillsOverlap && (
                              <div className="mt-1 flex flex-wrap gap-0.5">
                                {a.skillsOverlap.map((s) => (
                                  <span key={s} className="text-[9px] bg-zinc-100 px-1 rounded">{s}</span>
                                ))}
                              </div>
                            )}
                            <Select
                              value={a.stage}
                              onValueChange={(v) => {
                                setBoard((cur) => cur.map((x) => (x.id === a.id ? { ...x, stage: v as PosterStage } : x)));
                                toast.success(`Moved to ${v}`);
                              }}
                            >
                              <SelectTrigger className="h-7 mt-2 text-[10px]" onClick={(e) => e.stopPropagation()}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {posterStages.map((s) => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        )}
      </Tabs>

      <ApplicationModal
        listing={applyListing}
        open={!!applyListing}
        onOpenChange={(o) => !o && setApplyListing(null)}
        onSubmitted={() => setApplyListing(null)}
      />

      {detailApp && (
        <ApplicantDetailPanel app={detailApp} open={!!detailAppId} onClose={() => setDetailAppId(null)} />
      )}

      <AlertDialog open={!!withdrawId} onOpenChange={() => setWithdrawId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? You cannot re-apply to this listing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={withdraw}>Withdraw</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MyApplicationCard({ app, onWithdraw }: { app: MyApplication; onWithdraw: () => void }) {
  const listing = listings.find((l) => l.id === app.listingId);
  return (
    <div className="btc-card flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-3 flex-1">
        <span className="text-2xl">{app.logo}</span>
        <div>
          <h3 className="font-semibold text-zinc-900">{app.title}</h3>
          <p className="text-sm text-zinc-600">{app.company}</p>
          <p className="text-xs text-zinc-400 mt-0.5">Applied {app.appliedAt}</p>
          <div className="mt-2">
            <ApplicantProgressPill stage={app.stage} />
          </div>
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        <Button asChild variant="outline" size="sm">
          <Link to={`/app/talent`}>View Listing</Link>
        </Button>
        <Button variant="ghost" size="sm" className="text-red-600" onClick={onWithdraw}>
          Withdraw
        </Button>
      </div>
    </div>
  );
}

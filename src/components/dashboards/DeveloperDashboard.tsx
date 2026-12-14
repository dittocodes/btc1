import { Link } from "react-router-dom";
import { GitBranch, Star, Suitcase, Code, Handshake, ChatTeardropDots } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { firstName } from "@/lib/userUtils";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { listings } from "@/mocks/jobs";
import { Button } from "@/components/ui/button";
import { LogoPlaceholder } from "@/components/common/LogoPlaceholder";
import { OnboardingChecklist } from "@/components/dashboard/OnboardingChecklist";
import { TrendingTopics } from "@/components/dashboard/TrendingTopics";
import { PeopleYouMayKnow } from "@/components/dashboard/PeopleYouMayKnow";
import { ProfileCompletenessBanner } from "@/components/profile/ProfileCompletenessBanner";

export function DeveloperDashboard() {
  const { user } = useAuth();
  const gh = user.github;
  const matchedJobs = listings.filter((l) => l.type === "job" || l.type === "freelance").slice(0, 3);

  return (
    <DashboardLayout
      top={
        <>
          <OnboardingChecklist />
          <ProfileCompletenessBanner user={user} isOwn />
        </>
      }
      welcome={
        <WelcomeBar
          greeting={`Hey ${firstName(user.name)} 👨‍💻`}
          subtitle={`${gh?.contributions ?? 0} contributions · ${gh?.stars ?? 0} stars across ${gh?.repos ?? 0} repos. ${matchedJobs.length} new roles match your stack.`}
          ctaLabel="Browse Talent Board"
          ctaTo="/app/talent"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Job matches", value: 12, delta: "+4 today", trend: "up", icon: <Suitcase className="h-4 w-4" /> },
            { label: "Profile views", value: 78, delta: "+12 wk", trend: "up", icon: <Code className="h-4 w-4" /> },
            { label: "GitHub stars", value: gh?.stars ?? 0, delta: "+38 wk", trend: "up", icon: <Star className="h-4 w-4" /> },
            { label: "Reputation", value: user.reputation, delta: "+18", trend: "up", icon: <Star className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <PriorityActions
          actions={[
            { id: "p1", title: "Founding Engineer @ NexaPay", body: "96% match · ₹35-55L + 0.5-1.5%. Priya wants to chat.", cta: "Apply", to: "/app/talent", tone: "primary", icon: <Suitcase className="h-5 w-5 text-primary" /> },
            { id: "p2", title: "Open-source PR review request", body: "Two maintainers tagged you in the EdgeQueue v2 thread.", cta: "Review", to: "/app/forum", tone: "emerald", icon: <GitBranch className="h-5 w-5 text-emerald" /> },
            { id: "p3", title: "Co-founder ping from Priya Sharma", body: "Looking for a technical co-founder. Strong product fit.", cta: "Reply", to: "/app/profile/priya-sharma", tone: "pink", icon: <Handshake className="h-5 w-5 text-pink" /> },
          ]}
        />
      }
      side={
        <>
          <SidebarWidget title="Top job matches" icon={<Suitcase className="h-4 w-4 text-primary" />} action={<Link to="/app/talent" className="text-xs text-primary hover:underline">All</Link>}>
            <div className="space-y-3">
              {matchedJobs.map((j) => (
                <Link to="/app/talent" key={j.id} className="flex items-center gap-3 group">
                  <LogoPlaceholder name={j.company} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate group-hover:text-primary">{j.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{j.company} · {j.comp}</div>
                  </div>
                  <span className="text-[10px] font-bold rounded-full bg-primary/10 text-primary px-2 py-0.5">{j.matchScore}%</span>
                </Link>
              ))}
            </div>
          </SidebarWidget>

          <SidebarWidget title="GitHub activity" icon={<GitBranch className="h-4 w-4 text-primary" />}>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Top repo</span><span className="font-semibold truncate">{gh?.topRepo ?? "—"}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Contribs (yr)</span><span className="font-semibold">{gh?.contributions ?? 0}</span></div>
              <div className="grid grid-cols-12 gap-0.5 mt-2">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div key={i} className="h-3 rounded-sm" style={{ background: `hsl(var(--primary) / ${0.1 + Math.random() * 0.7})` }} />
                ))}
              </div>
            </div>
          </SidebarWidget>

          <SidebarWidget title="Trending" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <TrendingTopics />
          </SidebarWidget>
          <SidebarWidget title="People you may know">
            <PeopleYouMayKnow />
          </SidebarWidget>
        </>
      }
    />
  );
}

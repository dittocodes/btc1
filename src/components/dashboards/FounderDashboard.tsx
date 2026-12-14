import { Link } from "react-router-dom";
import { Eye, Users, Coins, Suitcase, Handshake, Vault, CalendarBlank, ChatTeardropDots, Star } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserSafe, profilePath, firstName } from "@/lib/userUtils";
import { eventPath } from "@/lib/normalize/domains";
import { events } from "@/mocks/events";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function FounderDashboard() {
  const { user } = useAuth();
  const startup = user.startup;

  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting={`Welcome back, ${firstName(user.name)} 👋`}
          subtitle={`${startup?.name ?? "Your startup"} · ${startup?.stage ?? "Seed"} · ${startup?.runway ?? "—"} runway. Here's what needs you today.`}
          ctaLabel="+ Post opportunity"
          ctaTo="/app/talent/new"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Profile views", value: 184, delta: "+24% wk", trend: "up", icon: <Eye className="h-4 w-4" /> },
            { label: "Open roles", value: 3, delta: "+1 today", trend: "up", icon: <Suitcase className="h-4 w-4" /> },
            { label: "Investor intros", value: 7, delta: "+2 this wk", trend: "up", icon: <Vault className="h-4 w-4" /> },
            { label: "GMV (mo)", value: startup?.gmv ?? "—", delta: "+18%", trend: "up", icon: <Coins className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <>
          <PriorityActions
            actions={[
              {
                id: "p1",
                title: "Reply to Rahul Verma",
                body: "94% co-founder match. Viewed your profile twice — momentum is hot.",
                cta: "Open chat",
                to: "/app/profile/rahul-verma",
                tone: "primary",
                icon: <Handshake className="h-5 w-5 text-primary" />,
              },
              {
                id: "p2",
                title: "Demo Day #7 closes in 14 days",
                body: "284 / 350 seats filled. Lock yours before the public tier opens.",
                cta: "RSVP",
                to: "/app/events/demo-day-7",
                tone: "pink",
                icon: <CalendarBlank className="h-5 w-5 text-pink" />,
              },
              {
                id: "p3",
                title: "Founding Engineer listing under-tagged",
                body: "Adding 'Go' and 'Postgres' would surface it to ~340 more developers.",
                cta: "Edit",
                to: "/app/talent/manage",
                tone: "emerald",
                icon: <Suitcase className="h-5 w-5 text-emerald" />,
              },
            ]}
          />
        </>
      }
      side={
        <>
          <SidebarWidget title="Co-founder matches" icon={<Handshake className="h-4 w-4 text-primary" />} action={<Link to="/app/cofounder" className="text-xs text-primary hover:underline">View all</Link>}>
            <div className="space-y-3">
              {[getUserSafe("u2"), getUserSafe("u4")].map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <Avatar className="h-9 w-9"><AvatarImage src={p.avatarUrl} /><AvatarFallback>{p.name[0]}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{p.title}</div>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs">Connect</Button>
                </div>
              ))}
            </div>
          </SidebarWidget>

          <SidebarWidget title="Upcoming events" icon={<CalendarBlank className="h-4 w-4 text-primary" />}>
            <div className="space-y-3">
              {events.filter((e) => e.slug).slice(0, 3).map((e) => (
                <Link to={eventPath(e)} key={e.id} className="flex gap-3 group">
                  <div className="h-12 w-12 rounded-lg flex items-center justify-center text-xl shrink-0" style={{ background: e.cover }}>
                    {e.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate group-hover:text-primary">{e.title}</div>
                    <div className="text-xs text-muted-foreground">{new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
                  </div>
                </Link>
              ))}
            </div>
          </SidebarWidget>

          <SidebarWidget title="Community pulse" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">New members</span><span className="font-semibold">+42 this week</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Hot thread</span><span className="font-semibold text-primary">#fundraising</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Your reputation</span><span className="font-semibold flex items-center gap-1"><Star weight="fill" className="h-3 w-3 text-amber" />{(user.reputation ?? 0).toLocaleString()}</span></div>
            </div>
          </SidebarWidget>
        </>
      }
    />
  );
}

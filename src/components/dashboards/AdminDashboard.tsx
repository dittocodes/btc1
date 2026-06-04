import { Link } from "react-router-dom";
import { ShieldCheck, Users, ChatTeardropDots, Warning, Clock, ChartLine } from "@phosphor-icons/react";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { Card } from "@/components/ui/card";
import { ResponsiveContainer, AreaChart, Area, Tooltip, XAxis } from "recharts";

const growth = Array.from({ length: 14 }).map((_, i) => ({ d: `D${i + 1}`, v: 1200 + i * 32 + Math.round(Math.random() * 18) }));

export function AdminDashboard() {
  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting="Community health — Admin"
          subtitle="Approvals, reports, and module engagement at a glance."
          ctaLabel="Open Approval Queue"
          ctaTo="/app/admin/approvals"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Pending approvals", value: 18, delta: "+5 today", trend: "up", icon: <ShieldCheck className="h-4 w-4" /> },
            { label: "Active members", value: "2.8k", delta: "+12% wk", trend: "up", icon: <Users className="h-4 w-4" /> },
            { label: "Reports open", value: 3, delta: "-2", trend: "down", icon: <Warning className="h-4 w-4" /> },
            { label: "Avg response", value: "2h 14m", delta: "-18m", trend: "down", icon: <Clock className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <>
          <PriorityActions
            actions={[
              { id: "p1", title: "5 new member applications", body: "Verify LinkedIn + GitHub before approving.", cta: "Review", to: "/app/admin/approvals", tone: "primary", icon: <ShieldCheck className="h-5 w-5 text-primary" /> },
              { id: "p2", title: "2 events awaiting approval", body: "BTC Hack Weekend + Founder Brunch.", cta: "Open", to: "/app/admin/approvals", tone: "emerald", icon: <ShieldCheck className="h-5 w-5 text-emerald" /> },
              { id: "p3", title: "1 reported thread", body: "Spam pattern detected in #marketplace.", cta: "Moderate", to: "/app/admin/approvals", tone: "amber", icon: <Warning className="h-5 w-5 text-amber" /> },
            ]}
          />

          <Card className="p-5 rounded-xl">
            <h3 className="font-semibold text-sm flex items-center gap-2 mb-4"><ChartLine className="h-4 w-4 text-primary" /> Member growth — last 14 days</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growth}>
                  <defs>
                    <linearGradient id="adminFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="d" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                  <Area type="monotone" dataKey="v" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#adminFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      }
      side={
        <>
          <SidebarWidget title="Module engagement" icon={<ChartLine className="h-4 w-4 text-primary" />}>
            <div className="space-y-2 text-sm">
              {[
                { m: "Talent Board", v: "62%" },
                { m: "Forum", v: "48%" },
                { m: "Events", v: "41%" },
                { m: "Mentorship", v: "28%" },
              ].map((x) => (
                <div key={x.m} className="flex items-center justify-between"><span className="text-muted-foreground">{x.m}</span><span className="font-semibold">{x.v}</span></div>
              ))}
            </div>
          </SidebarWidget>
          <SidebarWidget title="Trust & safety" icon={<ShieldCheck className="h-4 w-4 text-primary" />}>
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Spam blocked (wk)</span><span className="font-semibold">42</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Bans this month</span><span className="font-semibold">3</span></div>
            </div>
          </SidebarWidget>
          <SidebarWidget title="Recent forum reports" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <Link to="/app/admin/approvals" className="text-sm text-primary hover:underline">3 reports awaiting review</Link>
          </SidebarWidget>
        </>
      }
    />
  );
}

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { adminStats as mockAdminStats, signupsByDay, moduleEngagement, adminActivity, approvals, approvalActor } from "@/mocks/admin";
import { adminApi } from "@/api/admin";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ShieldCheck, ArrowUpRight, ArrowDownRight, ArrowRight } from "@phosphor-icons/react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={data.map((v, i) => ({ i, v }))}>
        <Line type="monotone" dataKey="v" stroke={`hsl(var(--${up ? "emerald" : "destructive"}))`} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function AdminOverview() {
  const [adminStats, setAdminStats] = useState(mockAdminStats);
  const [pendingApprovals, setPendingApprovals] = useState(approvals);
  const [activity, setActivity] = useState(adminActivity);

  useEffect(() => {
    if (!adminApi.enabled) return;
    void adminApi
      .stats()
      .then((s) => {
        setAdminStats([
          { label: "Members", value: String(s.members), delta: "+0%", trend: [40, 42, 45, 48, s.members] },
          {
            label: "Pending approvals",
            value: String(s.pending),
            delta: s.pending ? `+${s.pending}` : "0",
            trend: [2, 3, s.pending, s.pending, s.pending],
          },
          { label: "Active this week", value: String(s.active), delta: "+12%", trend: [30, 32, 35, 38, s.active] },
          { label: "Platform revenue", value: `₹${s.revenue}`, delta: "0%", trend: [0, 0, 0, 0, 0] },
        ]);
      })
      .catch(() => undefined);
    void adminApi
      .listApprovals()
      .then((items) => setPendingApprovals(items as typeof approvals))
      .catch(() => undefined);
    void adminApi
      .listActivity(8)
      .then((items) =>
        setActivity(
          items.map((a) => ({
            actor: "admin",
            action: a.type === "moderation" ? "resolved" : a.status,
            target: a.title,
            time: a.at ? new Date(a.at).toLocaleDateString() : "recent",
          }))
        )
      )
      .catch(() => undefined);
  }, []);

  return (
    <div className="container-wide py-8 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin
          </div>
          <h1 className="text-3xl font-bold tracking-tight mt-1">Operations overview</h1>
          <p className="text-muted-foreground mt-1">Snapshot of community health, growth, and pending work.</p>
        </div>
        <Button asChild className="bg-gradient-purple shadow-button"><Link to="/app/admin/approvals">Review {pendingApprovals.length} approvals <ArrowRight className="h-4 w-4" /></Link></Button>
      </header>

      <Card className="p-6 border-violet-200 bg-violet-50/30">
        <h2 className="font-semibold text-lg">Community Health</h2>
        <p className="text-3xl font-bold text-violet-700 mt-2">87/100 — Thriving</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
          <div><span className="text-muted-foreground">Weekly active</span><div className="font-semibold">34% of members</div></div>
          <div><span className="text-muted-foreground">Posts / active user</span><div className="font-semibold">2.4 / week</div></div>
          <div><span className="text-muted-foreground">New members (mo)</span><div className="font-semibold">+234 vs +198</div></div>
          <div><span className="text-muted-foreground">7-day retention</span><div className="font-semibold">61%</div></div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {adminStats.map((s) => {
          const up = !s.delta.startsWith("-");
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground uppercase tracking-wider">{s.label}</span>
                <span className={cn("font-semibold flex items-center gap-0.5", up ? "text-emerald" : "text-destructive")}>
                  {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {s.delta}
                </span>
              </div>
              <div className="text-3xl font-bold mt-2">{(s.value ?? 0).toLocaleString()}</div>
              <div className="mt-1 -mx-1"><Sparkline data={s.trend} up={up} /></div>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Signups vs approvals</h2>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" />Signups</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald" />Approved</span>
            </div>
          </div>
          <div className="h-72 mt-4">
            <ResponsiveContainer>
              <LineChart data={signupsByDay}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="signups" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="approved" stroke="hsl(var(--emerald))" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">Module engagement</h2>
          <p className="text-xs text-muted-foreground">Sessions this week</p>
          <div className="h-72 mt-4 -mx-2">
            <ResponsiveContainer>
              <BarChart data={moduleEngagement} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis type="category" dataKey="module" stroke="hsl(var(--muted-foreground))" fontSize={11} width={80} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="sessions" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Approvals + activity */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Latest approvals</h2>
            <Link to="/app/admin/approvals" className="text-xs text-primary font-medium hover:underline">View all →</Link>
          </div>
          <div className="space-y-2">
            {pendingApprovals.slice(0, 5).map((a) => {
              const u = approvalActor(a.submittedBy);
              return (
                <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/40 transition-colors">
                  <Avatar className="h-9 w-9"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{a.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{a.preview}</div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-bold rounded-full bg-secondary text-secondary-foreground px-2 py-0.5 capitalize">{a.kind}</span>
                  <span className="text-xs text-muted-foreground w-10 text-right">{a.submittedAt}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">Admin activity</h2>
          <div className="mt-4 space-y-4">
            {activity.map((a, i) => {
              const u = approvalActor(a.actor);
              return (
                <div key={i} className="flex gap-3 text-sm">
                  <Avatar className="h-8 w-8 mt-0.5"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="leading-snug">
                      <span className="font-medium">{u.name}</span> <span className="text-muted-foreground">{a.action}</span> <span className="font-medium">{a.target}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{a.time} ago</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

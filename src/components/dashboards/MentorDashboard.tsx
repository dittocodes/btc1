import { Link } from "react-router-dom";
import { Chalkboard, Star, Coins, CalendarBlank, ChatTeardropDots, Clock } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { firstName } from "@/lib/userUtils";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { Card } from "@/components/ui/card";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const earnings = [
  { week: "W1", value: 28000 },
  { week: "W2", value: 36000 },
  { week: "W3", value: 42000 },
  { week: "W4", value: 38000 },
  { week: "W5", value: 51000 },
  { week: "W6", value: 64000 },
];

export function MentorDashboard() {
  const { user } = useAuth();
  const m = user.mentorStats;
  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting={`Hi ${firstName(user.name)}`}
          subtitle={`${m?.sessions ?? 0} sessions · ${m?.rating ?? 0}★ avg rating. Next slot: ${m?.nextSlot ?? "—"}.`}
          ctaLabel="Manage availability"
          ctaTo="/app/settings?tab=mentorship"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Sessions (mo)", value: 18, delta: "+4", trend: "up", icon: <Chalkboard className="h-4 w-4" /> },
            { label: "Earnings (mo)", value: m?.earnings ?? "—", delta: "+22%", trend: "up", icon: <Coins className="h-4 w-4" /> },
            { label: "Avg rating", value: `${m?.rating ?? 0}★`, icon: <Star className="h-4 w-4" /> },
            { label: "Pending requests", value: 5, delta: "+2", trend: "up", icon: <Clock className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <>
          <PriorityActions
            actions={[
              { id: "p1", title: "5 new booking requests", body: "Confirm or reschedule before they auto-cancel in 48h.", cta: "Review", to: "/app/mentorship", tone: "primary", icon: <Chalkboard className="h-5 w-5 text-primary" /> },
              { id: "p2", title: "Weekly office hours — tomorrow", body: "12 founders RSVP'd. Run-of-show in your inbox.", cta: "Open", to: "/app/events", tone: "pink", icon: <CalendarBlank className="h-5 w-5 text-pink" /> },
              { id: "p3", title: "Reply to Priya's thread", body: "Org-design question waiting on you in #leadership.", cta: "Reply", to: "/app/forum", tone: "emerald", icon: <ChatTeardropDots className="h-5 w-5 text-emerald" /> },
            ]}
          />
          <Card className="p-5 rounded-xl">
            <h3 className="font-semibold text-sm flex items-center gap-2 mb-4"><Coins className="h-4 w-4 text-primary" /> Earnings — last 6 weeks</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={earnings}>
                  <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} formatter={(v: number) => `₹${v.toLocaleString()}`} />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3, fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      }
      side={
        <>
          <SidebarWidget title="Next sessions" icon={<CalendarBlank className="h-4 w-4 text-primary" />}>
            <div className="text-sm space-y-3">
              {[
                { who: "Priya Sharma", when: "Tomorrow, 4pm", topic: "Hiring playbook" },
                { who: "Arjun Nair", when: "Fri, 11am", topic: "Internship strategy" },
              ].map((s) => (
                <div key={s.who} className="flex items-center justify-between border-l-2 border-primary pl-3">
                  <div>
                    <div className="font-medium">{s.who}</div>
                    <div className="text-xs text-muted-foreground">{s.topic}</div>
                  </div>
                  <span className="text-xs text-muted-foreground">{s.when}</span>
                </div>
              ))}
            </div>
          </SidebarWidget>
          <SidebarWidget title="Reviews" icon={<Star className="h-4 w-4 text-primary" />}>
            <p className="text-sm italic text-muted-foreground">"Cleared 3 months of org-chart fog in 45 minutes."</p>
            <div className="text-xs text-muted-foreground mt-1">— Priya S., Founder</div>
          </SidebarWidget>
          <SidebarWidget title="Community" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <Link to="/app/forum" className="text-sm text-primary hover:underline">12 questions tagged @you</Link>
          </SidebarWidget>
        </>
      }
    />
  );
}

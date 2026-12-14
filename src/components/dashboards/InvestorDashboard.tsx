import { Link } from "react-router-dom";
import { Vault, TrendUp, FileText, Handshake, Buildings, Coins } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { firstName } from "@/lib/userUtils";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { Button } from "@/components/ui/button";

export function InvestorDashboard() {
  const { user } = useAuth();
  const fund = user.fund;

  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting={`Welcome, ${firstName(user.name)}`}
          subtitle={`${fund?.name ?? "Your fund"} · ${fund?.aum ?? "—"} AUM · ${fund?.portfolio ?? 0} portfolio companies. 4 new deals match your thesis.`}
          ctaLabel="Open Fund"
          ctaTo="/app/fund"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "New deals (wk)", value: 4, delta: "+2", trend: "up", icon: <Vault className="h-4 w-4" /> },
            { label: "NDAs signed", value: 12, delta: "+3", trend: "up", icon: <FileText className="h-4 w-4" /> },
            { label: "Portfolio cos", value: fund?.portfolio ?? 0, delta: "—", icon: <Buildings className="h-4 w-4" /> },
            { label: "Cheque size", value: fund?.cheque ?? "—", icon: <Coins className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <PriorityActions
          actions={[
            { id: "p1", title: "NexaPay raised series-A signal", body: "Priya Sharma's startup hit ₹120Cr GMV. 2 other LPs requested intro.", cta: "Open deal", to: "/app/fund", tone: "primary", icon: <TrendUp className="h-5 w-5 text-primary" /> },
            { id: "p2", title: "3 founders requested office hours", body: "All vetted, all in your fintech/devtools focus. Pick a slot to confirm.", cta: "Schedule", to: "/app/mentorship", tone: "emerald", icon: <Handshake className="h-5 w-5 text-emerald" /> },
            { id: "p3", title: "Demo Day #7 — 14 days out", body: "12 pitches, 5 in your thesis. Reserve front-row seats.", cta: "RSVP", to: "/app/events/demo-day-7", tone: "pink", icon: <Buildings className="h-5 w-5 text-pink" /> },
          ]}
        />
      }
      side={
        <>
          <SidebarWidget title="Active deal flow" icon={<Vault className="h-4 w-4 text-primary" />} action={<Link to="/app/fund" className="text-xs text-primary hover:underline">All</Link>}>
            <div className="space-y-3 text-sm">
              {[
                { name: "NexaPay", stage: "Seed", ask: "₹8Cr" },
                { name: "EdgeQueue", stage: "Pre-seed", ask: "₹3Cr" },
                { name: "Atlas AI", stage: "Series A", ask: "₹40Cr" },
              ].map((d) => (
                <div key={d.name} className="flex items-center justify-between rounded-lg border p-2.5 hover:bg-muted/40">
                  <div>
                    <div className="font-medium">{d.name}</div>
                    <div className="text-xs text-muted-foreground">{d.stage} · raising {d.ask}</div>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs">Review</Button>
                </div>
              ))}
            </div>
          </SidebarWidget>

          <SidebarWidget title="Investment thesis" icon={<TrendUp className="h-4 w-4 text-primary" />}>
            <div className="flex flex-wrap gap-2">
              {(fund?.thesis ?? []).map((t) => (
                <span key={t} className="rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">{t}</span>
              ))}
            </div>
          </SidebarWidget>

          <SidebarWidget title="Portfolio pulse" icon={<Buildings className="h-4 w-4 text-primary" />}>
            <div className="text-sm space-y-2">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Avg MRR growth</span><span className="font-semibold text-emerald">+18%</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Avg runway</span><span className="font-semibold">14 mo</span></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">At-risk</span><span className="font-semibold text-amber">2 cos</span></div>
            </div>
          </SidebarWidget>
        </>
      }
    />
  );
}

import { Link } from "react-router-dom";
import { PaintBrush, Eye, Handshake, Suitcase, Palette, ChatTeardropDots } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { firstName } from "@/lib/userUtils";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";

export function DesignerDashboard() {
  const { user } = useAuth();
  const info = user.designerInfo;
  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting={`Hey ${firstName(user.name)} 🎨`}
          subtitle={`${info?.tools.join(" · ") ?? "Figma · Framer"}. 6 founders are looking for a design partner this week.`}
          ctaLabel="Find a co-founder"
          ctaTo="/app/cofounder"
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Profile views", value: 142, delta: "+22% wk", trend: "up", icon: <Eye className="h-4 w-4" /> },
            { label: "Co-founder pings", value: 6, delta: "+3", trend: "up", icon: <Handshake className="h-4 w-4" /> },
            { label: "Freelance gigs", value: 4, delta: "+1", trend: "up", icon: <Suitcase className="h-4 w-4" /> },
            { label: "Portfolio claps", value: "1.8k", delta: "+12%", trend: "up", icon: <PaintBrush className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <PriorityActions
          actions={[
            { id: "p1", title: "Priya Sharma wants a design partner", body: "Founding designer at NexaPay (Seed). Equity + salary.", cta: "Reply", to: "/app/profile/priya-sharma", tone: "primary", icon: <Handshake className="h-5 w-5 text-primary" /> },
            { id: "p2", title: "3 freelance design briefs match you", body: "Avg ₹1.2L per project. Razorpay, Cred-stage budgets.", cta: "View", to: "/app/talent", tone: "emerald", icon: <Suitcase className="h-5 w-5 text-emerald" /> },
            { id: "p3", title: "Design critique session — Saturday", body: "Host the next BTC design jam. 24 designers RSVP'd.", cta: "Host", to: "/app/events/new", tone: "pink", icon: <Palette className="h-5 w-5 text-pink" /> },
          ]}
        />
      }
      side={
        <>
          <SidebarWidget title="Portfolio links" icon={<PaintBrush className="h-4 w-4 text-primary" />}>
            <div className="text-sm space-y-2">
              <div>Dribbble: <a className="text-primary hover:underline" href="#">{info?.dribbble}</a></div>
              <div>Behance: <a className="text-primary hover:underline" href="#">{info?.behance}</a></div>
            </div>
          </SidebarWidget>
          <SidebarWidget title="Design jams" icon={<Palette className="h-4 w-4 text-primary" />}>
            <div className="text-sm text-muted-foreground">Next: <span className="text-foreground font-medium">Saturday, 4pm @ HSR</span></div>
          </SidebarWidget>
          <SidebarWidget title="Community" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <div className="text-sm">Join <Link to="/app/forum" className="text-primary hover:underline">#design-craft</Link> — 142 active.</div>
          </SidebarWidget>
        </>
      }
    />
  );
}

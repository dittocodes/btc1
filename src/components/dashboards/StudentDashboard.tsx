import { Link } from "react-router-dom";
import { Student, Trophy, Suitcase, Code, Chalkboard, ChatTeardropDots, Lightning } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import { firstName } from "@/lib/userUtils";
import { DashboardLayout, WelcomeBar, QuickStats, PriorityActions, SidebarWidget } from "./_shared";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function StudentDashboard() {
  const { user } = useAuth();
  const s = user.studentInfo;
  return (
    <DashboardLayout
      welcome={
        <WelcomeBar
          greeting={`Hey ${firstName(user.name)} 🎓`}
          subtitle={`${s?.major ?? "CS"} · ${s?.year ?? "Senior"} @ ${s?.university ?? "—"}. 4 internships match your profile this week.`}
          ctaLabel="Find internships"
          ctaTo="/app/talent"
          accent={
            <div className="mt-3 max-w-md">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground">Profile completeness</span>
                <span className="font-semibold">{s?.profileCompleteness ?? 0}%</span>
              </div>
              <Progress value={s?.profileCompleteness ?? 0} className="h-1.5" />
            </div>
          }
        />
      }
      stats={
        <QuickStats
          stats={[
            { label: "Internship matches", value: 4, delta: "+2", trend: "up", icon: <Suitcase className="h-4 w-4" /> },
            { label: "Hackathons (yr)", value: 6, delta: "+1", trend: "up", icon: <Trophy className="h-4 w-4" /> },
            { label: "Mentor replies", value: 3, delta: "+1", trend: "up", icon: <Chalkboard className="h-4 w-4" /> },
            { label: "Reputation", value: user.reputation, delta: "+24", trend: "up", icon: <Code className="h-4 w-4" /> },
          ]}
        />
      }
      main={
        <>
          <PriorityActions
            actions={[
              { id: "p1", title: "ML Infra Intern @ Atlas AI", body: "92% match · ₹80k/mo · summer intake. Apply by Friday.", cta: "Apply", to: "/app/talent", tone: "primary", icon: <Suitcase className="h-5 w-5 text-primary" /> },
              { id: "p2", title: "Complete your profile", body: "You're 28% from full visibility. Add projects to unlock more matches.", cta: "Edit", to: `/app/profile/${user.slug}`, tone: "amber", icon: <Lightning className="h-5 w-5 text-amber" /> },
              { id: "p3", title: "BTC Hack Weekend — May 10", body: "₹1L prize pool. 4-person teams. Free entry for students.", cta: "Register", to: "/app/events", tone: "pink", icon: <Trophy className="h-5 w-5 text-pink" /> },
            ]}
          />

          <Card className="p-5 rounded-xl bg-gradient-purple text-primary-foreground">
            <div className="flex items-start gap-4">
              <Student weight="fill" className="h-8 w-8 shrink-0" />
              <div>
                <h3 className="font-semibold">Free mentorship for students</h3>
                <p className="text-sm text-primary-foreground/80 mt-1">Book a 30-min office hour with any BTC mentor — no charge for students.</p>
                <Button asChild variant="secondary" size="sm" className="mt-3">
                  <Link to="/app/mentorship">Browse mentors</Link>
                </Button>
              </div>
            </div>
          </Card>
        </>
      }
      side={
        <>
          <SidebarWidget title="Skill leveling" icon={<Code className="h-4 w-4 text-primary" />}>
            <div className="space-y-2.5">
              {user.skills.map((sk) => (
                <div key={sk.name}>
                  <div className="flex items-center justify-between text-xs mb-1"><span>{sk.name}</span><span className="text-muted-foreground">{sk.level}</span></div>
                  <Progress value={sk.level} className="h-1.5" />
                </div>
              ))}
            </div>
          </SidebarWidget>
          <SidebarWidget title="Hackathons" icon={<Trophy className="h-4 w-4 text-primary" />}>
            <div className="text-sm">2 upcoming · join a team in <Link to="/app/forum" className="text-primary hover:underline">#hackathons</Link></div>
          </SidebarWidget>
          <SidebarWidget title="Community" icon={<ChatTeardropDots className="h-4 w-4 text-primary" />}>
            <div className="text-sm">42 students online now</div>
          </SidebarWidget>
        </>
      }
    />
  );
}

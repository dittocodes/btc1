import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "@/components/ui/use-toast";
import confetti from "canvas-confetti";
import { communityApi } from "@/api/community";
import { AccessGate } from "@/components/common/AccessGate";
import { ProfileCompletenessBanner } from "@/components/profile/ProfileCompletenessBanner";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";

const PERKS = [
  { title: "AI co-founder matching", desc: "We re-rank candidates daily based on your profile" },
  { title: "Demo Day priority access", desc: "Apply before public registration opens" },
  { title: "Verified badge", desc: "Shown across your profile, posts, and listings" },
  { title: "Mentor office hours", desc: "Free monthly slots with senior operators" },
];

export default function CommunityJoin() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [why, setWhy] = useState("");
  const [referrer, setReferrer] = useState("");

  // Profile completeness — heuristic on what's filled
  const checks = [
    !!user.bio && user.bio.length > 40,
    !!user.title,
    !!user.company,
    (user.skills?.length ?? 0) >= 3,
    !!user.links?.linkedin || !!user.links?.github,
    (user.openTo?.length ?? 0) >= 1,
  ];
  const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const lowCompleteness = completeness < 80;

  const submit = async () => {
    try {
      if (hasAuthToken() && !isDemoMode) {
        await communityApi.join({ why, referrer: referrer || undefined });
      }
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.4 }, colors: ["#a855f7", "#c084fc", "#f0abfc"] });
      toast({
        title: "Application sent",
        description: "Admin will review within 24 hours. We'll DM you the WhatsApp invite link once approved.",
      });
      setTimeout(() => nav("/app"), 1500);
    } catch (err) {
      toast({
        title: "Could not submit",
        description: err instanceof Error ? err.message : "Try again later.",
        variant: "destructive",
      });
    }
  };

  return (
    <AccessGate user={user} featureName="Community membership" minPercent={60}>
    <div className="container-wide py-8 max-w-5xl">
      <ProfileCompletenessBanner user={user} isOwn />
      <div className="text-center max-w-2xl mx-auto mt-4">
        <div className="inline-flex items-center text-xs uppercase tracking-wider font-semibold text-primary">Member application</div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-2">Join the inner circle</h1>
        <p className="mt-3 text-muted-foreground">Already on the platform — this upgrades you to full community member with access to Demo Day, fund, and verified badge.</p>
      </div>

      <div className="mt-10 grid lg:grid-cols-[1fr,420px] gap-8">
        <Card className="p-6 space-y-6">
          <div>
            <Label>Pre-filled from your profile</Label>
            <div className="mt-2 flex items-center gap-3 p-3 rounded-xl bg-muted/50">
              <Avatar className="h-10 w-10"><AvatarImage src={user.avatarUrl} /><AvatarFallback>{user.name?.[0] ?? "?"}</AvatarFallback></Avatar>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{user.name} <span className="text-muted-foreground font-normal">· {user.role}</span></div>
                <div className="text-xs text-muted-foreground truncate">{user.title}{user.company && ` · ${user.company}`} · {user.location}</div>
              </div>
              <Link to={`/app/profile/${user.slug}`} className="text-xs text-primary hover:underline">Edit profile</Link>
            </div>
          </div>

          <div className="rounded-xl border p-4 bg-muted/40">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Profile completeness</span>
              <span className={`font-bold ${lowCompleteness ? "text-amber" : "text-emerald"}`}>{completeness}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-background overflow-hidden">
              <div className={`h-full transition-all ${lowCompleteness ? "bg-amber" : "bg-emerald"}`} style={{ width: `${completeness}%` }} />
            </div>
            {lowCompleteness && (
              <p className="mt-2 text-xs text-amber">⚠ Profiles below 80% are usually rejected. <Link to={`/app/profile/${user.slug}`} className="underline">Complete it first</Link>.</p>
            )}
          </div>

          <div>
            <Label>Why do you want to join? <span className="text-muted-foreground">(min. 100 chars)</span></Label>
            <Textarea rows={5} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="What you'll bring, what you're looking for, what you've built." className="mt-1.5" />
            <div className="mt-1 text-xs text-muted-foreground">{why.length} / 100</div>
          </div>

          <div>
            <Label>Referrer (optional)</Label>
            <Input value={referrer} onChange={(e) => setReferrer(e.target.value)} placeholder="Member who suggested you join" className="mt-1.5" />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" asChild><Link to="/app">Maybe later</Link></Button>
            <Button onClick={submit} disabled={why.length < 100} className="bg-gradient-purple shadow-button">Submit application</Button>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-primary/10 via-secondary to-pink/10 border-primary/20">
          <h2 className="font-semibold">What you unlock</h2>
          <ul className="mt-4 space-y-4">
            {PERKS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0"><Check className="h-3.5 w-3.5" /></div>
                <div>
                  <div className="font-medium text-sm">{p.title}</div>
                  <div className="text-xs text-muted-foreground">{p.desc}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 pt-6 border-t border-primary/20 text-xs text-muted-foreground">
            <strong className="text-foreground">12,400+</strong> verified members · <strong className="text-foreground">94%</strong> approval rate · <strong className="text-foreground">~24h</strong> review
          </div>
        </Card>
      </div>
    </div>
    </AccessGate>
  );
}

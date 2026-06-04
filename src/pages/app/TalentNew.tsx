import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { ListingType } from "@/mocks/jobs";
import { createTalentListing } from "@/lib/apiCreate";
import { cn } from "@/lib/utils";
import { CaretLeft, MapPin, CurrencyInr, UsersThree } from "@phosphor-icons/react";
import { toast } from "@/components/ui/use-toast";

const TYPES: { id: ListingType; label: string; emoji: string }[] = [
  { id: "job", label: "Full-time job", emoji: "💼" },
  { id: "internship", label: "Internship", emoji: "🎓" },
  { id: "collab", label: "Collab / Co-founder", emoji: "🤝" },
  { id: "freelance", label: "Freelance gig", emoji: "⚡" },
];

export default function TalentNew() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [type, setType] = useState<ListingType>("job");
  const [title, setTitle] = useState("");
  const [comp, setComp] = useState("");
  const [location, setLocation] = useState("Bengaluru");
  const [tags, setTags] = useState("");
  const [desc, setDesc] = useState("");
  const [publishing, setPublishing] = useState(false);

  return (
    <div className="container-wide py-8">
      <Link to="/app/talent" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><CaretLeft className="h-4 w-4" /> Back to board</Link>
      <h1 className="text-3xl font-bold tracking-tight mt-2">Post an opportunity</h1>

      <div className="mt-8 grid lg:grid-cols-[1fr,440px] gap-8">
        <div className="space-y-6">
          <Card className="p-6">
            <Label>Listing type</Label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {TYPES.map((t) => (
                <button key={t.id} onClick={() => setType(t.id)} className={cn("p-4 rounded-xl border text-left transition-all", type === t.id ? "border-primary bg-primary/5" : "hover:border-primary/40")}>
                  <div className="text-2xl">{t.emoji}</div>
                  <div className="text-sm font-medium mt-1">{t.label}</div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Founding Backend Engineer" className="mt-1.5" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Compensation</Label>
                <Input value={comp} onChange={(e) => setComp(e.target.value)} placeholder="₹35-55L + equity" className="mt-1.5" />
              </div>
              <div>
                <Label>Location</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Tags (comma separated)</Label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Go, Postgres, Fintech" className="mt-1.5" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={6} placeholder="What you need, what you offer, how to apply" className="mt-1.5" />
            </div>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" asChild><Link to="/app/talent">Cancel</Link></Button>
            <Button
              className="bg-gradient-purple"
              disabled={!title.trim() || publishing}
              onClick={async () => {
                setPublishing(true);
                try {
                  await createTalentListing({
                    type,
                    title,
                    company: user.company || user.name,
                    posterId: user.id,
                    location,
                    comp,
                    tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
                    desc,
                  });
                  toast({ title: "Listing published 🎉", description: "Visible to the community." });
                  nav("/app/talent");
                } catch (e) {
                  toast({
                    title: "Could not publish",
                    description: e instanceof Error ? e.message : "Try again",
                    variant: "destructive",
                  });
                } finally {
                  setPublishing(false);
                }
              }}
            >
              {publishing ? "Publishing…" : "Publish listing"}
            </Button>
          </div>
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-24 self-start">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Live preview</div>
          <Card className="p-5 border-l-4" style={{ borderLeftColor: `hsl(var(--type-${type}))` }}>
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center text-2xl shrink-0">{TYPES.find((t) => t.id === type)?.emoji}</div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] uppercase tracking-wider font-bold rounded px-1.5 py-0.5" style={{ background: `hsl(var(--type-${type}) / 0.12)`, color: `hsl(var(--type-${type}))` }}>{type}</span>
                <h3 className="font-semibold mt-1">{title || "Your title here"}</h3>
                <div className="text-sm text-muted-foreground">{user.company || user.name}</div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {location}</span>
                  {comp && <span className="flex items-center gap-1"><CurrencyInr className="h-3 w-3" /> {comp}</span>}
                  <span className="flex items-center gap-1"><UsersThree className="h-3 w-3" /> 0 applied</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{desc || "Description preview…"}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.split(",").map((t) => t.trim()).filter(Boolean).map((t) => <span key={t} className="text-[11px] rounded-full bg-muted px-2 py-0.5">{t}</span>)}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CaretLeft } from "@phosphor-icons/react";
import { toast } from "@/components/ui/use-toast";
import { EventCategory } from "@/mocks/events";
import { useAuth } from "@/contexts/AuthContext";
import { createEventRecord } from "@/lib/apiCreate";

const CATS: EventCategory[] = ["Demo Day", "Workshop", "Meetup", "Hackathon", "Panel", "Office Hours"];
const COVERS = [
  "linear-gradient(135deg, hsl(262 83% 58%), hsl(258 90% 66%))",
  "linear-gradient(135deg, hsl(160 84% 30%), hsl(173 80% 36%))",
  "linear-gradient(135deg, hsl(32 95% 44%), hsl(330 81% 60%))",
  "linear-gradient(135deg, hsl(263 70% 18%), hsl(262 83% 58%))",
  "linear-gradient(135deg, hsl(191 91% 36%), hsl(239 84% 67%))",
];

export default function EventNew() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [publishing, setPublishing] = useState(false);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState<EventCategory>("Meetup");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("Bengaluru");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("0");
  const [cover, setCover] = useState(COVERS[0]);

  return (
    <div className="container-wide py-8">
      <Link to="/app/events" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><CaretLeft className="h-4 w-4" /> Back to events</Link>
      <h1 className="text-3xl font-bold tracking-tight mt-2">Host an event</h1>

      <div className="mt-8 grid lg:grid-cols-[1fr,440px] gap-8">
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div>
              <Label>Event title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bengaluru Fintech Meetup #12" className="mt-1.5" />
            </div>
            <div>
              <Label>Category</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATS.map((c) => (
                  <button key={c} onClick={() => setCat(c)} className={`text-xs h-8 px-3 rounded-full border ${cat === c ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-muted"}`}>{c}</button>
                ))}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Date & time</Label>
                <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label>Location</Label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={5} className="mt-1.5" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>Price (₹, 0 = free)</Label>
                <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label>Cover</Label>
                <div className="mt-2 flex gap-2 flex-wrap">
                  {COVERS.map((c, i) => (
                    <button key={i} onClick={() => setCover(c)} className={`h-9 w-9 rounded-lg border-2 ${cover === c ? "border-primary scale-110" : "border-transparent"} transition-transform`} style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          </Card>
          <div className="flex justify-end gap-2">
            <Button variant="outline" asChild><Link to="/app/events">Cancel</Link></Button>
            <Button
              className="bg-gradient-purple"
              disabled={!title.trim() || !date || publishing}
              onClick={async () => {
                setPublishing(true);
                try {
                  const created = await createEventRecord({
                    title,
                    category: cat,
                    date,
                    location,
                    desc,
                    price: Number(price) || 0,
                    cover,
                    hostId: user.id,
                  });
                  toast({ title: "Event published 🎉" });
                  nav(created ? `/app/events/${created.slug}` : "/app/events");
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
              {publishing ? "Publishing…" : "Publish event"}
            </Button>
          </div>
        </div>

        <div className="lg:sticky lg:top-24 self-start">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Live preview</div>
          <Card className="overflow-hidden">
            <div className="h-32 relative text-primary-foreground p-4 flex flex-col justify-between" style={{ background: cover }}>
              <span className="text-[10px] uppercase tracking-wider font-bold bg-white/20 backdrop-blur px-2 py-0.5 rounded-full w-fit">{cat}</span>
              <div className="text-4xl">🎉</div>
            </div>
            <div className="p-5">
              <h3 className="font-semibold">{title || "Your event title"}</h3>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{desc || "Description preview…"}</p>
              <div className="mt-3 text-xs text-muted-foreground">{location} · {Number(price) === 0 ? "Free" : `₹${price}`}</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

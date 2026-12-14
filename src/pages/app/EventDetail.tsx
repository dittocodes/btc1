import { useParams, Link } from "react-router-dom";
import { useEvent } from "@/hooks/domainQueries";
import { eventsApi } from "@/api/domains";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";
import { getUserSafe, profilePath, userInitial } from "@/lib/userUtils";
import { users } from "@/mocks/users";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CalendarBlank, MapPin, Clock, UsersThree, ShareNetwork, CaretLeft, CheckCircle } from "@phosphor-icons/react";
import confetti from "canvas-confetti";
import { useState } from "react";
import { toast } from "sonner";
import { notify } from "@/lib/notificationEvents";
import { useNotifications } from "@/contexts/NotificationsContext";

export default function EventDetail() {
  const { slug = "" } = useParams();
  const { event } = useEvent(slug);
  const { push } = useNotifications();
  const [rsvped, setRsvped] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [extra, setExtra] = useState(0);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!event) return <div className="container-wide py-12">Event not found.</div>;

  const host = getUserSafe(event.hostId);
  const total = event.rsvpCount + extra;
  const isFull = total >= event.capacity;

  const useApiRsvp =
    featureFlags.USE_API_EVENTS && hasAuthToken() && !isDemoMode;

  const rsvp = async () => {
    if (isFull && !rsvped) {
      setWaitlisted(true);
      toast.success("Added to waitlist", { description: "We'll email you the moment a seat opens." });
      return;
    }
    try {
      if (useApiRsvp) await eventsApi.rsvp(event.id);
      setRsvped(true);
      setExtra(1);
      localStorage.setItem("btc-rsvp-event", "1");
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.3 }, colors: ["#a855f7", "#c084fc", "#f0abfc"] });
      notify(push, {
        type: "event_rsvp",
        eventName: event.title,
        date: new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        href: `/app/events/${event.slug}`,
      });
      toast.success("You're going! 🎉", { description: `See you at ${event.title}.` });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "RSVP failed");
    }
  };

  const cancel = async () => {
    try {
      if (useApiRsvp) await eventsApi.cancelRsvp(event.id);
      setRsvped(false);
      setExtra(0);
      setConfirmCancel(false);
      toast("RSVP cancelled");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not cancel");
    }
  };

  const addToCalendar = () => {
    const start = new Date(event.date);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${event.title}`,
      `LOCATION:${event.location}`,
      `DESCRIPTION:${(event.desc ?? "").replace(/\n/g, " ")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.slug}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Calendar file downloaded");
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: event.title, url }); } catch {}
    } else {
      navigator.clipboard?.writeText(url);
      toast.success("Link copied");
    }
  };

  return (
    <div className="pb-12">
      <div className="relative h-72 md:h-96 text-primary-foreground overflow-hidden" style={{ background: event.cover }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(0_0%_100%/0.2),transparent_60%)]" />
        <div className="container-wide relative h-full flex flex-col justify-end pb-10">
          <Link to="/app/events" className="text-sm text-white/80 hover:text-white inline-flex items-center gap-1 mb-4 w-fit"><CaretLeft className="h-4 w-4" /> All events</Link>
          <span className="inline-block w-fit text-[10px] uppercase tracking-widest font-bold bg-white/20 backdrop-blur px-2.5 py-1 rounded-full">{event.category}</span>
          <h1 className="text-4xl md:text-5xl font-bold mt-3 max-w-3xl">{event.title}</h1>
          <p className="mt-2 max-w-2xl text-white/85">{event.desc}</p>
        </div>
      </div>

      <div className="container-wide mt-6 md:mt-8 grid lg:grid-cols-[1fr,360px] gap-8">
        <div className="space-y-8">
          <Card className="p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start gap-3 min-w-0">
              <CalendarBlank className="h-5 w-5 text-primary mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Date & time</div>
                <div className="font-semibold mt-0.5">{new Date(event.date).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</div>
                <div className="text-sm text-muted-foreground">{new Date(event.date).toLocaleString("en-IN", { hour: "numeric", minute: "2-digit" })} · {event.duration}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 min-w-0">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Location</div>
                <div className="font-semibold mt-0.5 leading-snug break-words">{event.location}</div>
                <div className="text-sm text-muted-foreground">{event.online ? "Join link emailed" : "In-person"}</div>
              </div>
            </div>
            <div className="flex items-start gap-3 min-w-0">
              <UsersThree className="h-5 w-5 text-primary mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Going</div>
                <div className="font-semibold mt-0.5">{total} / {event.capacity}</div>
                <div className="text-sm text-muted-foreground">{Math.max(0, event.capacity - total)} seats left</div>
              </div>
            </div>
          </Card>

          {event.agenda && (
            <Card className="p-6">
              <h2 className="font-semibold text-lg flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Agenda</h2>
              <div className="mt-4 divide-y">
                {event.agenda.map((a, i) => (
                  <div key={i} className="flex gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="w-20 text-sm font-mono text-muted-foreground">{a.time}</div>
                    <div className="flex-1">
                      <div className="font-medium">{a.title}</div>
                      {a.speaker && <div className="text-xs text-muted-foreground mt-0.5">{a.speaker}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {event.speakers && (
            <Card className="p-6">
              <h2 className="font-semibold text-lg">Speakers</h2>
              <div className="mt-4 grid sm:grid-cols-3 gap-4">
                {event.speakers.map((sid) => {
                  const s = getUserSafe(sid);
                  return (
                    <Link key={sid} to={profilePath(s)} className="text-center group">
                      <Avatar className="h-16 w-16 mx-auto ring-2 ring-primary/20 group-hover:ring-primary transition"><AvatarImage src={s.avatarUrl} /><AvatarFallback>{userInitial(s.name)}</AvatarFallback></Avatar>
                      <div className="font-medium text-sm mt-2 group-hover:text-primary">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.title}</div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="font-semibold text-lg">Location</h2>
            <div className="mt-4 h-64 rounded-xl bg-gradient-to-br from-secondary to-primary/10 relative flex items-center justify-center border">
              <MapPin className="h-10 w-10 text-primary" />
              <div className="absolute bottom-4 left-4 right-4 bg-background/95 backdrop-blur rounded-lg px-4 py-3 shadow-soft">
                <div className="font-medium text-sm">{event.location}</div>
                <div className="text-xs text-muted-foreground">Bengaluru, Karnataka</div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold text-lg">Who's going</h2>
            <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
              {users.slice(0, 8).map((u) => (
                <Link key={u.id} to={profilePath(u)} className="text-center group">
                  <Avatar className="h-12 w-12 mx-auto"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{userInitial(u.name)}</AvatarFallback></Avatar>
                  <div className="text-[10px] mt-1 truncate group-hover:text-primary">{(u.name ?? "").split(" ")[0] || "Guest"}</div>
                </Link>
              ))}
              <div className="h-12 w-12 mx-auto rounded-full bg-muted text-muted-foreground text-xs font-semibold flex items-center justify-center">+{total - users.length}</div>
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24 self-start space-y-4">
          <Card className="p-6">
            <div className="text-3xl font-bold">{event.price === 0 ? "Free" : `₹${event.price}`}</div>
            <div className="text-xs text-muted-foreground">per attendee</div>
            {rsvped ? (
              <>
                <div className="mt-5 flex items-center justify-center gap-2 h-11 rounded-md bg-emerald/10 text-emerald font-semibold">
                  <CheckCircle className="h-5 w-5" /> You're going
                </div>
                <Button variant="outline" className="w-full mt-2" onClick={() => setConfirmCancel(true)}>Cancel RSVP</Button>
              </>
            ) : waitlisted ? (
              <Button disabled className="mt-5 w-full h-11">✓ On the waitlist</Button>
            ) : (
              <Button onClick={rsvp} className="mt-5 w-full bg-gradient-purple shadow-button h-11 text-base active:scale-[0.97]">
                {isFull ? "Join waitlist" : "RSVP now"}
              </Button>
            )}
            <Button variant="outline" className="w-full mt-2" onClick={addToCalendar}><CalendarBlank className="h-4 w-4" /> Add to calendar</Button>
            <Button variant="outline" className="w-full mt-2" onClick={share}><ShareNetwork className="h-4 w-4" /> Share</Button>
            <div className="mt-5 text-xs text-muted-foreground">Hosted by</div>
            <Link to={profilePath(host)} className="mt-2 flex items-center gap-2 group">
              <Avatar className="h-9 w-9"><AvatarImage src={host.avatarUrl} /><AvatarFallback>{userInitial(host.name)}</AvatarFallback></Avatar>
              <div>
                <div className="text-sm font-medium group-hover:text-primary">{host.name}</div>
                <div className="text-xs text-muted-foreground">{host.title}</div>
              </div>
            </Link>
          </Card>
        </aside>
      </div>

      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel your RSVP?</AlertDialogTitle>
            <AlertDialogDescription>Your seat will go to the next person on the waitlist. You can rejoin if seats remain.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep RSVP</AlertDialogCancel>
            <AlertDialogAction onClick={cancel}>Cancel anyway</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

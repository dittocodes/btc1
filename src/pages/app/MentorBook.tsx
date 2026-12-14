import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useMentorsList, useMentorAvailableSlots } from "@/hooks/domainQueries";
import { mentorsApi, paymentsApi } from "@/api/domains";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";
import { getUser } from "@/mocks/users";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { CaretLeft, Check, Clock, VideoCamera, ChatTeardropDots, CurrencyInr } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import confetti from "canvas-confetti";
import { loadPreviewAvailability, previewSlotsForDate } from "@/lib/mentorAvailability";

const STEPS = ["Type", "Date", "Context", "Payment"] as const;
const TYPES = [
  { id: "video", label: "Video call", icon: VideoCamera, dur: "60 min" },
  { id: "async", label: "Async written", icon: ChatTeardropDots, dur: "1-2 days" },
];

export default function MentorBook() {
  const { id } = useParams();
  const nav = useNavigate();
  const { mentors } = useMentorsList();
  const mentor = mentors.find((m) => m.userId === id);
  const u = mentor ? getUser(mentor.userId) : null;

  const [step, setStep] = useState(0);
  const [type, setType] = useState("video");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [slot, setSlot] = useState("");
  const [context, setContext] = useState("");

  const dateIso = date ? date.toISOString().slice(0, 10) : "";
  const useApi = featureFlags.USE_API_MENTORSHIP && hasAuthToken() && !isDemoMode;
  const { data: slotData, isLoading: slotsLoading } = useMentorAvailableSlots(id ?? "", dateIso);

  const availableSlots = useMemo(() => {
    if (useApi && slotData?.slots) {
      return slotData.slots.map((s) => s.label);
    }
    if (!date || !id) return [];
    const settings = loadPreviewAvailability(id);
    return previewSlotsForDate(settings, date).map((s) => s.label);
  }, [useApi, slotData, date, id]);

  useEffect(() => {
    if (availableSlots.length && !availableSlots.includes(slot)) {
      setSlot(availableSlots[0]);
    } else if (!availableSlots.length) {
      setSlot("");
    }
  }, [availableSlots, slot]);

  if (!mentor || !u) return <div className="container-wide py-12">Mentor not found.</div>;

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));
  const submit = async () => {
    if (!slot || !date) {
      toast({ title: "Pick a time", description: "Choose an available slot before confirming.", variant: "destructive" });
      return;
    }
    try {
      if (useApi && id) {
        await paymentsApi.checkout({
          amount_inr: mentor.pricePerHour,
          description: `Mentor session with ${u.name}`,
          mentor_id: id,
        });
        await mentorsApi.book(id, {
          session_type: type,
          slot,
          date: dateIso,
          context,
          amount_inr: mentor.pricePerHour,
        });
      }
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 } });
      toast({ title: "Booked! 🎉", description: `Confirmation sent. ${u.name} will reply within ${mentor.responseTime}.` });
      nav("/app/mentorship");
    } catch (e) {
      toast({
        title: "Booking failed",
        description: e instanceof Error ? e.message : "Try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container-wide py-8 max-w-4xl">
      <Link to="/app/mentorship" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><CaretLeft className="h-4 w-4" /> Back to mentors</Link>

      <Card className="mt-4 p-6 flex items-center gap-4">
        <Avatar className="h-14 w-14"><AvatarImage src={u.avatarUrl} /><AvatarFallback>{u.name[0]}</AvatarFallback></Avatar>
        <div className="flex-1">
          <div className="font-bold">Booking session with {u.name}</div>
          <div className="text-sm text-muted-foreground">{u.title}{u.company && ` · ${u.company}`}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-xl font-bold flex items-center"><CurrencyInr className="h-4 w-4" />{(mentor.pricePerHour ?? 0).toLocaleString()}</div>
        </div>
      </Card>

      <div className="mt-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div className={cn("h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition", i < step ? "bg-emerald text-white" : i === step ? "bg-gradient-purple text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <div className={cn("text-xs font-medium", i <= step ? "text-foreground" : "text-muted-foreground")}>{s}</div>
            {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border" />}
          </div>
        ))}
      </div>

      <Card className="mt-6 p-6 min-h-[320px]">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {step === 0 && (
              <div>
                <h2 className="font-semibold text-lg">How do you want to meet?</h2>
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  {TYPES.map((t) => (
                    <button key={t.id} onClick={() => setType(t.id)} className={cn("p-5 rounded-xl border text-left transition-all", type === t.id ? "border-primary bg-primary/5" : "hover:border-primary/40")}>
                      <t.icon className="h-6 w-6 text-primary" />
                      <div className="font-semibold mt-3">{t.label}</div>
                      <div className="text-xs text-muted-foreground">{t.dur}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 1 && (
              <div>
                <h2 className="font-semibold text-lg">Pick a date & time</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Slots respect the mentor&apos;s weekly calendar and buffer between sessions.
                </p>
                <div className="mt-4 grid md:grid-cols-[auto,1fr] gap-6">
                  <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))} />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3"><Clock className="h-3 w-3 inline mr-1" />Available slots</div>
                    {slotsLoading && useApi ? (
                      <p className="text-sm text-muted-foreground">Loading open slots…</p>
                    ) : availableSlots.length === 0 ? (
                      <p className="text-sm text-muted-foreground rounded-lg border border-dashed p-4">
                        No open slots on this day. Try another date or ask the mentor to add availability in Settings → Mentorship.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {availableSlots.map((s) => (
                          <button key={s} onClick={() => setSlot(s)} className={cn("h-10 rounded-lg border text-sm font-medium transition", slot === s ? "border-primary bg-primary/5 text-primary" : "hover:border-primary/40")}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h2 className="font-semibold text-lg">What do you want to discuss?</h2>
                <p className="text-sm text-muted-foreground mt-1">Helps {u.name.split(" ")[0]} prepare. The more specific, the better.</p>
                <Textarea rows={8} value={context} onChange={(e) => setContext(e.target.value)} placeholder="My team is 12 engineers and we're about to scale to 30. I'm worried about losing our culture. What do I need to put in place now?" className="mt-4" />
              </div>
            )}
            {step === 3 && (
              <div>
                <h2 className="font-semibold text-lg">Review & pay</h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Mentor</span><span className="font-medium">{u.name}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Type</span><span className="font-medium capitalize">{type}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">When</span><span className="font-medium">{date?.toDateString()} · {slot || "—"}</span></div>
                  <div className="flex justify-between border-t pt-3"><span className="font-semibold">Total</span><span className="font-bold flex items-center"><CurrencyInr className="h-4 w-4" />{(mentor.pricePerHour ?? 0).toLocaleString()}</span></div>
                </div>
                <div className="mt-6 p-4 rounded-xl bg-muted/50 text-xs text-muted-foreground">
                  💳 Payment is mocked in this preview. In production we'd hand off to Stripe / Razorpay.
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Card>

      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={back} disabled={step === 0}><CaretLeft className="h-4 w-4" /> Back</Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={next} className="bg-gradient-purple" disabled={step === 1 && !slot}>Continue</Button>
        ) : (
          <Button onClick={() => void submit()} className="bg-gradient-purple shadow-button" disabled={!slot}>Confirm & pay</Button>
        )}
      </div>
    </div>
  );
}

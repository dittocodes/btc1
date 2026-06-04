import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Warning, CircleNotch, CheckCircle } from "@phosphor-icons/react";
import { useAuth } from "@/contexts/AuthContext";
import type { User } from "@/mocks/users";
import type { Listing } from "@/mocks/jobs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { talentApi } from "@/api/domains";
import { featureFlags } from "@/api/client";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { toast } from "sonner";

const CTC_OPTIONS = [
  "Fresher",
  "Under ₹5L",
  "₹5-10L",
  "₹10-20L",
  "₹20-40L",
  "₹40L+",
  "Prefer not to say",
] as const;

const NOTICE_OPTIONS = ["Immediate", "15 days", "30 days", "60 days", "90 days", "Currently studying"] as const;
const AVAIL_OPTIONS = ["Full-time", "Part-time", "Remote only", "Hybrid", "Flexible"] as const;

export type ApplicationFormData = {
  coverNote: string;
  currentCtc?: string;
  expectedCtc: string;
  noticePeriod: string;
  availability: string;
  portfolioUrl?: string;
  extraNote?: string;
  resumeFile?: File;
};

function calcCompleteness(user: User): number {
  let score = 10;
  if (user.avatarUrl) score += 5;
  if (user.bio && user.bio.length > 50) score += 5;
  if (user.location) score += 5;
  if (user.links?.linkedin) score += 15;
  if (user.links?.github) score += 15;
  if (user.skills.length >= 3) score += 10;
  if (user.openTo.length >= 2) score += 5;
  return Math.min(100, score);
}

interface ApplicationModalProps {
  listing: Listing | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: (listingId: string) => void;
}

export function ApplicationModal({ listing, open, onOpenChange, onSubmitted }: ApplicationModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [form, setForm] = useState<ApplicationFormData>({
    coverNote: "",
    expectedCtc: "Prefer not to say",
    noticePeriod: "30 days",
    availability: "Full-time",
  });

  const completeness = useMemo(() => calcCompleteness(user), [user]);
  const topSkills = user.skills.slice(0, 5).map((s) => s.name);

  const reset = () => {
    setStep(1);
    setConfirmed(false);
    setForm({
      coverNote: "",
      expectedCtc: "Prefer not to say",
      noticePeriod: "30 days",
      availability: "Full-time",
    });
  };

  const coverLen = form.coverNote.length;
  const coverValid = coverLen >= 50 && coverLen <= 500;

  const submit = async () => {
    if (!listing || !confirmed || !coverValid) return;
    setLoading(true);
    try {
      const body = {
        listing_id: listing.id,
        cover_note: form.coverNote,
        current_ctc: form.currentCtc,
        expected_ctc: form.expectedCtc,
        notice_period: form.noticePeriod,
        availability: form.availability,
        portfolio_url: form.portfolioUrl,
        extra_note: form.extraNote,
        message: form.coverNote,
      };
      if (featureFlags.USE_API_TALENT && hasAuthToken() && !isDemoMode) {
        await talentApi.applyFull(listing.id, body);
      }
      toast.success("Application submitted! The team will review and reach out.");
      onSubmitted(listing.id);
      onOpenChange(false);
      reset();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Application failed");
    } finally {
      setLoading(false);
    }
  };

  if (!listing) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply — {listing.title}</DialogTitle>
          <DialogDescription>
            {listing.company} · Step {step} of 3
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div className="btc-card shadow-none">
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold text-zinc-900">{user.name}</div>
                  <div className="text-sm text-zinc-600">{user.title}</div>
                  <div className="text-xs text-zinc-500 mt-1">Profile {completeness}% complete</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {topSkills.map((s) => (
                  <span key={s} className="text-[10px] bg-zinc-100 px-2 py-0.5 rounded-full">{s}</span>
                ))}
              </div>
              <div className="mt-3 text-xs text-zinc-600 space-y-1">
                {user.links?.linkedin && <div>LinkedIn: {user.links.linkedin}</div>}
                {user.links?.github && <div>GitHub: {user.links.github}</div>}
              </div>
            </div>
            {completeness < 70 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 flex gap-3">
                <Warning size={24} className="text-amber-600 shrink-0" aria-hidden />
                <div className="text-sm text-amber-900">
                  Your profile is incomplete. A stronger profile gets 3x more interview callbacks. Complete it before applying?
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button asChild variant="secondary" size="sm">
                      <Link to="/app/settings#profile">Complete Profile First</Link>
                    </Button>
                    <Button size="sm" onClick={() => setStep(2)}>
                      Apply Anyway
                    </Button>
                  </div>
                </div>
              </div>
            )}
            {completeness >= 70 && (
              <Button className="w-full" onClick={() => setStep(2)}>
                Continue
              </Button>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="cover">Cover note / Why this role *</Label>
              <Textarea
                id="cover"
                value={form.coverNote}
                onChange={(e) => setForm((f) => ({ ...f, coverNote: e.target.value }))}
                className="btc-input mt-1 min-h-[100px]"
                placeholder="50–500 characters"
              />
              <p className={`text-xs mt-1 ${coverValid ? "text-green-600" : "text-zinc-500"}`}>
                {coverLen}/500 {coverLen < 50 && "(min 50)"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Current CTC (optional)</Label>
                <Select value={form.currentCtc} onValueChange={(v) => setForm((f) => ({ ...f, currentCtc: v }))}>
                  <SelectTrigger className="btc-input mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {CTC_OPTIONS.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Expected CTC *</Label>
                <Select value={form.expectedCtc} onValueChange={(v) => setForm((f) => ({ ...f, expectedCtc: v }))}>
                  <SelectTrigger className="btc-input mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CTC_OPTIONS.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Notice period *</Label>
                <Select value={form.noticePeriod} onValueChange={(v) => setForm((f) => ({ ...f, noticePeriod: v }))}>
                  <SelectTrigger className="btc-input mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {NOTICE_OPTIONS.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Availability *</Label>
                <Select value={form.availability} onValueChange={(v) => setForm((f) => ({ ...f, availability: v }))}>
                  <SelectTrigger className="btc-input mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {AVAIL_OPTIONS.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="portfolio">Portfolio URL (optional)</Label>
              <input
                id="portfolio"
                type="url"
                className="btc-input mt-1"
                value={form.portfolioUrl ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, portfolioUrl: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="extra">Anything else? (optional, 200 max)</Label>
              <Textarea
                id="extra"
                maxLength={200}
                value={form.extraNote ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, extraNote: e.target.value }))}
                className="btc-input mt-1"
              />
            </div>
            <div>
              <Label htmlFor="resume">Resume (PDF, max 5MB, optional)</Label>
              <input
                id="resume"
                type="file"
                accept=".pdf"
                className="btc-input mt-1"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size > 5 * 1024 * 1024) {
                    toast.error("Resume must be under 5MB");
                    return;
                  }
                  setForm((prev) => ({ ...prev, resumeFile: f }));
                }}
              />
            </div>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
              <Button disabled={!coverValid} onClick={() => setStep(3)}>Review</Button>
            </DialogFooter>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="btc-card shadow-none text-sm space-y-2">
              <p><strong>Role:</strong> {listing.title} at {listing.company}</p>
              <p><strong>Cover note:</strong> {form.coverNote.slice(0, 120)}…</p>
              <p><strong>Expected CTC:</strong> {form.expectedCtc}</p>
              <p><strong>Notice:</strong> {form.noticePeriod}</p>
              <p><strong>Availability:</strong> {form.availability}</p>
            </div>
            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1" />
              I confirm this information is accurate
            </label>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
              <Button disabled={!confirmed || loading} onClick={submit}>
                {loading ? <CircleNotch className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                Submit Application
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

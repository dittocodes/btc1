import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CaretLeft, CaretRight, Rocket, Code, Coins, Student, Palette, BookOpen, LinkedinLogo, GithubLogo, CircleNotch } from "@phosphor-icons/react";
import { Role } from "@/mocks/users";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { registrationApi } from "@/api/registration";
import { fetchGitHubStats, fetchLinkedInPreview } from "@/lib/socialConnect";

const ROLES: { id: Role; label: string; icon: any; desc: string; color: string }[] = [
  { id: "founder", label: "Founder", icon: Rocket, desc: "Building or planning to build a startup", color: "from-primary to-primary-glow" },
  { id: "developer", label: "Developer", icon: Code, desc: "Engineer looking for opportunities", color: "from-indigo to-primary" },
  { id: "investor", label: "Investor", icon: Coins, desc: "Angel, VC, or family office", color: "from-navy to-primary-deep" },
  { id: "designer", label: "Designer", icon: Palette, desc: "Product, brand, or UX designer", color: "from-pink to-amber" },
  { id: "mentor", label: "Mentor", icon: Student, desc: "Senior operator advising startups", color: "from-emerald to-teal" },
  { id: "student", label: "Student", icon: BookOpen, desc: "Learning, hacking, looking for internships", color: "from-cyan to-indigo" },
];

const INTERESTS = ["AI/ML", "Fintech", "DevTools", "Climate", "Health", "SaaS", "Web3", "Hardware", "D2C", "Education", "Gaming", "Open Source"];

const STEPS = ["Role", "Basics", "Professional", "Connect", "Interests", "Review"] as const;

type RegisterPrefill = {
  name?: string;
  email?: string;
  phone?: string;
  role?: Role;
};

export default function Register() {
  const nav = useNavigate();
  const routerLocation = useLocation();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("Bengaluru");
  const [bio, setBio] = useState("");
  const [profDetail, setProfDetail] = useState("");
  const [linkedin, setLinkedin] = useState(false);
  const [github, setGithub] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liLoading, setLiLoading] = useState(false);
  const [ghLoading, setGhLoading] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpDevCode, setOtpDevCode] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const prefill = (routerLocation.state as { prefill?: RegisterPrefill } | null)?.prefill;
    if (!prefill) return;
    if (prefill.name) setName(prefill.name);
    if (prefill.email) setEmail(prefill.email);
    if (prefill.role) {
      setRole(prefill.role);
      setStep(1);
    } else if (prefill.name || prefill.email) {
      setStep(1);
    }
  }, [routerLocation.state]);

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const sendEmailCode = async () => {
    const trimmed = email.trim();
    if (!trimmed.includes("@")) {
      toast.error("Enter a valid email first.");
      return;
    }
    setOtpSending(true);
    setOtpDevCode(null);
    try {
      const res = await registrationApi.sendOtp(trimmed);
      setEmailVerified(false);
      if (res.dev_code) {
        setOtpDevCode(res.dev_code);
        toast.message("Dev mode", { description: `Verification code: ${res.dev_code}` });
      } else {
        toast.success("Verification code sent to your inbox");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send code");
    } finally {
      setOtpSending(false);
    }
  };

  const verifyEmailCode = async () => {
    const trimmed = email.trim();
    if (!trimmed.includes("@") || emailOtp.trim().length < 4) {
      toast.error("Enter your email and the 6-digit code.");
      return;
    }
    setOtpVerifying(true);
    try {
      await registrationApi.verifyOtp(trimmed, emailOtp.trim());
      setEmailVerified(true);
      toast.success("Email verified");
    } catch (e) {
      setEmailVerified(false);
      toast.error(e instanceof Error ? e.message : "Invalid code");
    } finally {
      setOtpVerifying(false);
    }
  };

  const canNext = () => {
    if (step === 0) return !!role;
    if (step === 1) return name.length > 1 && email.includes("@") && emailVerified;
    if (step === 2) return bio.length > 10;
    if (step === 4) return interests.length >= 2;
    return true;
  };

  const isApplicationComplete = () =>
    !!role &&
    name.trim().length > 1 &&
    email.trim().includes("@") &&
    emailVerified &&
    bio.length > 10 &&
    interests.length >= 2;

  const submitApplication = async () => {
    const trimmed = email.trim();
    if (!trimmed.includes("@")) {
      toast.error("Add a valid email on the Basics step before submitting.");
      return;
    }
    if (!isApplicationComplete() || !role) {
      toast.error("Finish all steps: role, basics, bio, at least 2 interests, then review.");
      return;
    }
    setSubmitting(true);
    try {
      await registrationApi.submitApplication({
        email: trimmed,
        name: name.trim(),
        role,
        location: location.trim() || "Bengaluru",
        bio,
        prof_detail: profDetail.trim(),
        interests,
        linkedin,
        github,
      });
      toast.success("Application submitted — we'll review within 24 hours.");
      nav("/register/success");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero text-primary-foreground">
      {/* Top bar */}
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Button variant="ghost" size="sm" asChild className="text-white/90 hover:text-white hover:bg-white/10 shrink-0 -ml-2 px-2 sm:px-3">
            <Link to="/" className="flex items-center gap-1.5">
              <CaretLeft className="h-4 w-4 shrink-0" />
              <span className="text-sm font-medium">Home</span>
            </Link>
          </Button>
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight min-w-0 truncate">
            <div className="h-8 w-8 rounded-lg bg-gradient-purple flex shrink-0 items-center justify-center text-sm">BT</div>
            <span className="truncate">BengaluruTech</span>
          </Link>
        </div>
        <div className="text-xs opacity-70 shrink-0">Step {step + 1} of {STEPS.length}</div>
      </header>

      {/* Progress */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-primary to-primary-glow" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
        <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wider opacity-60">
          {STEPS.map((s, i) => (
            <span key={s} className={i <= step ? "text-primary-foreground opacity-100" : ""}>{s}</span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-[1fr,420px] gap-10">
        {/* Form */}
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {step === 0 && (
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Welcome to BengaluruTech 👋</h1>
                  <p className="mt-2 text-white/70">First — what brings you here?</p>
                  <div className="mt-8 grid sm:grid-cols-2 gap-3">
                    {ROLES.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setRole(r.id)}
                        className={cn(
                          "text-left p-5 rounded-2xl border transition-all",
                          role === r.id ? "border-primary bg-white/10 shadow-glow" : "border-white/10 hover:border-white/30 bg-white/5",
                        )}
                      >
                        <div className={cn("h-10 w-10 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3", r.color)}>
                          <r.icon className="h-5 w-5" />
                        </div>
                        <div className="font-semibold">{r.label}</div>
                        <div className="text-xs text-white/60 mt-0.5">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="max-w-md">
                  <h1 className="text-3xl font-bold">The basics</h1>
                  <p className="mt-2 text-white/70">So we can address you properly.</p>
                  <div className="mt-8 space-y-4">
                    <div>
                      <Label className="text-white/80">Full name</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 bg-white/5 border-white/15 text-white placeholder:text-white/40" placeholder="e.g. Priya Sharma" />
                    </div>
                    <div>
                      <Label className="text-white/80">Email</Label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setEmailVerified(false);
                          setEmailOtp("");
                          setOtpDevCode(null);
                        }}
                        className="mt-1.5 bg-white/5 border-white/15 text-white placeholder:text-white/40"
                        placeholder="you@startup.in"
                      />
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-white/80">Verify email</Label>
                        {emailVerified ? (
                          <span className="text-xs font-semibold text-emerald-400">Verified</span>
                        ) : (
                          <span className="text-xs text-white/50">Required before submit</span>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-white/20 text-white hover:bg-white/10"
                        disabled={otpSending || !email.includes("@")}
                        onClick={() => void sendEmailCode()}
                      >
                        {otpSending ? <CircleNotch className="h-4 w-4 animate-spin" /> : null}
                        {otpSending ? "Sending…" : "Send verification code"}
                      </Button>
                      {otpDevCode && !emailVerified && (
                        <p className="text-xs text-violet-300">Dev code: {otpDevCode}</p>
                      )}
                      <div className="flex gap-2">
                        <Input
                          value={emailOtp}
                          onChange={(e) => setEmailOtp(e.target.value)}
                          inputMode="numeric"
                          placeholder="6-digit code"
                          className="bg-white/5 border-white/15 text-white placeholder:text-white/40"
                        />
                        <Button
                          type="button"
                          size="sm"
                          className="shrink-0 bg-violet-600 hover:bg-violet-700"
                          disabled={otpVerifying || emailOtp.trim().length < 4}
                          onClick={() => void verifyEmailCode()}
                        >
                          {otpVerifying ? "…" : "Verify"}
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="text-white/80">Location</Label>
                      <Input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1.5 bg-white/5 border-white/15 text-white placeholder:text-white/40" />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="max-w-md">
                  <h1 className="text-3xl font-bold">Tell us about your work</h1>
                  <p className="mt-2 text-white/70">{role === "founder" ? "What are you building?" : role === "investor" ? "What's your fund / thesis?" : "What do you do?"}</p>
                  <div className="mt-8 space-y-4">
                    <div>
                      <Label className="text-white/80">Headline / current role</Label>
                      <Input value={profDetail} onChange={(e) => setProfDetail(e.target.value)} placeholder={role === "founder" ? "Founder & CEO at NexaPay" : "Senior Engineer at Cred"} className="mt-1.5 bg-white/5 border-white/15 text-white placeholder:text-white/40" />
                    </div>
                    <div>
                      <Label className="text-white/80">Short bio</Label>
                      <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} placeholder="One paragraph. What you do, what you're looking for." className="mt-1.5 bg-white/5 border-white/15 text-white placeholder:text-white/40" />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="max-w-md">
                  <h1 className="text-3xl font-bold">Verify yourself</h1>
                  <p className="mt-2 text-white/70">Linking accounts speeds up admin approval & gets you a verified badge. Optional — skip if you prefer.</p>
                  <div className="mt-8 space-y-4">
                    <div className={cn("p-5 rounded-2xl border", linkedin ? "border-primary bg-white/10" : "border-white/10 bg-white/5")}>
                      <div className="flex items-center gap-3 mb-3">
                        <LinkedinLogo className="h-5 w-5" />
                        <div>
                          <div className="font-semibold">LinkedIn</div>
                          <div className="text-xs text-white/60">Paste your profile URL</div>
                        </div>
                        {linkedin && <Check className="h-5 w-5 text-primary ml-auto" />}
                      </div>
                      <Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/username" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
                      <Button
                        type="button"
                        size="sm"
                        className="mt-2 bg-[#0A66C2] hover:bg-[#004182] text-white"
                        disabled={liLoading || !linkedinUrl.includes("linkedin")}
                        onClick={async () => {
                          setLiLoading(true);
                          try {
                            await fetchLinkedInPreview(linkedinUrl);
                            setLinkedin(true);
                            toast.success("LinkedIn verified");
                          } catch {
                            toast.error("Could not verify LinkedIn URL");
                          } finally {
                            setLiLoading(false);
                          }
                        }}
                      >
                        {liLoading ? <CircleNotch className="h-4 w-4 animate-spin" /> : null} Verify LinkedIn
                      </Button>
                    </div>
                    <div className={cn("p-5 rounded-2xl border", github ? "border-primary bg-white/10" : "border-white/10 bg-white/5")}>
                      <div className="flex items-center gap-3 mb-3">
                        <GithubLogo className="h-5 w-5" />
                        <div>
                          <div className="font-semibold">GitHub</div>
                          <div className="text-xs text-white/60">Paste your profile URL</div>
                        </div>
                        {github && <Check className="h-5 w-5 text-primary ml-auto" />}
                      </div>
                      <Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" className="bg-white/5 border-white/15 text-white placeholder:text-white/40" />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="mt-2"
                        disabled={ghLoading || !githubUrl.includes("github")}
                        onClick={async () => {
                          setGhLoading(true);
                          try {
                            await fetchGitHubStats(githubUrl.split("/").filter(Boolean).pop() || githubUrl);
                            setGithub(true);
                            toast.success("GitHub verified");
                          } catch {
                            toast.error("Could not verify GitHub URL");
                          } finally {
                            setGhLoading(false);
                          }
                        }}
                      >
                        {ghLoading ? <CircleNotch className="h-4 w-4 animate-spin" /> : null} Verify GitHub
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h1 className="text-3xl font-bold">Pick your interests</h1>
                  <p className="mt-2 text-white/70">We'll personalize your feed. Pick at least 2.</p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    {INTERESTS.map((i) => {
                      const sel = interests.includes(i);
                      return (
                        <button
                          key={i}
                          onClick={() => setInterests((cur) => (sel ? cur.filter((x) => x !== i) : [...cur, i]))}
                          className={cn("px-4 py-2 rounded-full text-sm font-medium border transition-all", sel ? "bg-primary border-primary text-primary-foreground" : "bg-white/5 border-white/15 hover:border-white/40")}
                        >
                          {i}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="max-w-md">
                  <h1 className="text-3xl font-bold">Looking good</h1>
                  <p className="mt-2 text-white/70">Submit and an admin will review within 24 hours.</p>
                  <Card className="mt-8 p-6 bg-white/5 border-white/15 text-primary-foreground">
                    <div className="text-xs uppercase tracking-wider text-white/60">Your profile</div>
                    <div className="mt-2 font-semibold text-lg">{name || "—"}</div>
                    <div className="text-sm text-white/70">{profDetail || "—"} · {location}</div>
                    <div className="mt-3 text-sm text-white/80">{bio || "—"}</div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {interests.map((i) => <span key={i} className="text-[10px] rounded-full bg-white/10 px-2 py-0.5">{i}</span>)}
                    </div>
                  </Card>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex items-center justify-between">
            {step === 0 ? (
              <Button variant="ghost" asChild className="text-white hover:bg-white/10">
                <Link to="/">
                  <CaretLeft className="h-4 w-4" /> Back to home
                </Link>
              </Button>
            ) : (
              <Button variant="ghost" onClick={back} className="text-white hover:bg-white/10">
                <CaretLeft className="h-4 w-4" /> Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={next} disabled={!canNext()} className="bg-gradient-purple shadow-button">
                Continue <CaretRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={() => void submitApplication()}
                disabled={submitting}
                className="bg-gradient-purple shadow-button"
              >
                {submitting ? (
                  <>
                    <CircleNotch className="h-4 w-4 animate-spin mr-2" />
                    Submitting…
                  </>
                ) : (
                  "Submit application"
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Live preview */}
        <div className="hidden lg:block">
          <div className="sticky top-10">
            <div className="text-xs uppercase tracking-wider text-white/50 mb-3">Live preview</div>
            <Card className="p-6 bg-white/5 border-white/15 text-primary-foreground overflow-hidden">
              <div className="h-20 -m-6 mb-4 bg-gradient-purple" />
              <div className="-mt-12 mb-4">
                <Avatar className="h-20 w-20 ring-4 ring-[hsl(263_70%_18%)]">
                  <AvatarFallback className="bg-white/10 text-white text-2xl">{name ? name[0] : "?"}</AvatarFallback>
                </Avatar>
              </div>
              <div className="font-bold text-lg">{name || "Your name"}</div>
              <div className="text-sm text-white/70">{profDetail || "Your headline"}</div>
              <div className="mt-1 text-xs text-white/50">{location}</div>
              {role && <div className="mt-3 inline-block text-[10px] uppercase tracking-wider rounded-full bg-primary/30 text-white px-2 py-0.5 font-semibold">{role}</div>}
              <div className="mt-4 text-sm text-white/80 line-clamp-4">{bio || "Your bio appears here…"}</div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {interests.slice(0, 6).map((i) => <span key={i} className="text-[10px] rounded-full bg-white/10 px-2 py-0.5">{i}</span>)}
              </div>
              <div className="mt-4 flex gap-2 text-xs text-white/60">
                {linkedin && <span className="flex items-center gap-1"><LinkedinLogo className="h-3 w-3" />Verified</span>}
                {github && <span className="flex items-center gap-1"><GithubLogo className="h-3 w-3" />Verified</span>}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

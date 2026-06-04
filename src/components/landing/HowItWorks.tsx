import { CheckCircle, GithubLogo, LinkedinLogo } from "@phosphor-icons/react";

const steps = [
  {
    n: "1",
    title: "Sign Up & Get Verified",
    desc: "Create your profile with one-click LinkedIn and GitHub sync. Our team reviews every application to keep the community high-quality.",
    note: "Average approval time: 12 hours",
    art: (
      <div className="rounded-2xl bg-gradient-to-br from-primary-deep to-primary-darker p-6 shadow-glow">
        <div className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 p-5 space-y-3">
          <div className="h-3 w-2/3 rounded bg-white/20" />
          <div className="h-3 w-1/2 rounded bg-white/10" />
          <div className="flex gap-2 pt-2">
            <button className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A66C2] text-white text-xs font-semibold py-2">
              <LinkedinLogo size={14} /> LinkedIn
            </button>
            <button className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-black text-white text-xs font-semibold py-2">
              <GithubLogo size={14} /> GitHub
            </button>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <CheckCircle size={14} className="text-emerald-400" />
            <span className="text-xs text-white/70">Profile synced</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    n: "2",
    title: "Complete Your Profile",
    desc: "Add your skills, interests, and what you're open to. The more you share, the better the AI matches you with opportunities.",
    art: (
      <div className="rounded-2xl bg-gradient-to-br from-primary-deep to-primary-darker p-6 shadow-glow">
        <div className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-purple grid place-items-center text-white font-bold">
              AS
            </div>
            <div className="flex-1">
              <div className="h-3 w-3/4 rounded bg-white/20 mb-2" />
              <div className="h-2 w-1/2 rounded bg-white/10" />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["React", "Node", "AI/ML", "Founder", "Web3"].map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-1 rounded-full bg-primary/30 text-primary-glow border border-primary/40"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    n: "3",
    title: "Unlock the Ecosystem",
    desc: "Access everything: jobs, events, funding, mentors, co-founders, and a 12,000+ member community. All in one place.",
    art: (
      <div className="rounded-2xl bg-gradient-to-br from-primary-deep to-primary-darker p-6 shadow-glow">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-lg bg-white/5 border border-white/10 grid place-items-center"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="h-2.5 w-2.5 rounded-full bg-primary-glow" />
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

const HowItWorks = () => {
  return (
    <section id="how" className="py-24 md:py-32 bg-secondary/40 relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 10%, hsl(var(--primary)/0.08), transparent 40%), radial-gradient(circle at 80% 90%, hsl(var(--indigo)/0.08), transparent 40%)",
        }}
      />
      <div className="container-narrow relative">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase">
            Get Started
          </span>
          <h2 className="mt-5 text-3xl md:text-5xl font-bold text-foreground tracking-tight">
            Get Started in 3 Steps
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From application to access in less than a day.
          </p>
        </div>

        <div className="mt-20 relative">
          {/* Dotted connector */}
          <div
            aria-hidden
            className="hidden lg:block absolute top-24 left-[16%] right-[16%] h-px"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to right, hsl(var(--primary)) 0 6px, transparent 6px 14px)",
            }}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-8 relative">
            {steps.map((s) => (
              <div key={s.n} className="flex flex-col items-center text-center">
                <div className="relative h-14 w-14 rounded-full bg-gradient-purple grid place-items-center text-white text-xl font-bold shadow-glow">
                  {s.n}
                </div>
                <div className="mt-8 w-full max-w-sm">{s.art}</div>
                <h3 className="mt-7 text-xl font-semibold text-foreground">
                  {s.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-xs">
                  {s.desc}
                </p>
                {s.note && (
                  <p className="mt-2 text-xs text-primary font-medium">{s.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

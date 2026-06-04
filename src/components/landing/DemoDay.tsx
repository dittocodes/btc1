import { ArrowRight, TrendUp, CalendarBlank, MapPin, Microphone } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

const speakers = [
  { name: "Anita Rao", role: "Partner, Blume", avatar: "https://i.pravatar.cc/120?u=anita-rao" },
  { name: "Priya Sharma", role: "Founder, NexaPay", avatar: "https://i.pravatar.cc/120?u=priya-sharma" },
  { name: "Meera Iyer", role: "Ex-VP Eng, Flipkart", avatar: "https://i.pravatar.cc/120?u=meera-iyer" },
  { name: "Divya Menon", role: "Principal, Stellaris", avatar: "https://i.pravatar.cc/120?u=divya-menon" },
];

const agenda = [
  { time: "3:00", title: "Doors open + networking" },
  { time: "3:30", title: "Opening keynote", who: "Anita Rao" },
  { time: "4:00", title: "Pitches — Batch A (6 startups)" },
  { time: "5:00", title: "Investor mixer + break" },
  { time: "5:30", title: "Pitches — Batch B (6 startups)" },
  { time: "6:30", title: "Awards + closing" },
];

function useCountUp(target: number, durationMs = 1500, run = true) {
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);
  useEffect(() => {
    if (!run || startedRef.current) return;
    startedRef.current = true;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, run]);
  return val;
}

const StatTile = ({ value, suffix, label, run }: { value: number; suffix?: string; label: string; run: boolean }) => {
  const v = useCountUp(value, 1400, run);
  return (
    <div className="rounded-xl border border-white/15 bg-white/5 backdrop-blur-md p-4 md:p-5">
      <div className="text-2xl md:text-4xl font-bold text-white tabular-nums">
        {v}
        {suffix}
      </div>
      <div className="mt-1 text-[11px] md:text-xs uppercase tracking-wider" style={{ color: "hsl(258 90% 82%)" }}>
        {label}
      </div>
    </div>
  );
};

const DemoDay = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(true)),
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="demoday"
      ref={sectionRef}
      className="py-24 md:py-32 relative overflow-hidden"
    >
      {/* Unsplash bg */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=2400&q=80')",
        }}
      />
      {/* Gradient overlay */}
      <div aria-hidden className="absolute inset-0 bg-gradient-demo opacity-90" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at top, hsl(var(--primary-glow) / 0.35) 0%, transparent 60%), radial-gradient(ellipse at bottom right, hsl(var(--indigo) / 0.4) 0%, transparent 55%)",
        }}
      />

      <div className="container-narrow relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: heading + stats + CTAs */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-soft text-amber text-xs font-bold tracking-wider uppercase">
            <TrendUp size={12} />
            Flagship Event
          </span>
          <h2 className="mt-5 text-3xl md:text-5xl font-bold text-white tracking-tight">
            Monthly VC <span className="text-gradient-purple">Demo Day</span>
          </h2>
          <p className="mt-5 text-base md:text-lg leading-relaxed" style={{ color: "hsl(258 90% 88%)" }}>
            12 startups. 5 minutes each. 40+ investors in the room. Every month, Bengaluru's most promising
            companies pitch live. Top 3 get featured across the entire community for the following quarter.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm" style={{ color: "hsl(258 90% 88%)" }}>
            <span className="inline-flex items-center gap-1.5"><CalendarBlank className="h-4 w-4" /> May 2, 3:00 PM</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> 91Springboard, Koramangala</span>
            <span className="inline-flex items-center gap-1.5"><Microphone className="h-4 w-4" /> Live + streamed</span>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 md:gap-4">
            <StatTile value={48} label="Startups Pitched" run={inView} />
            <StatTile value={12} label="Got Funded" run={inView} />
            <StatTile value={23} suffix="Cr" label="₹ Raised" run={inView} />
          </div>

          {/* Speakers row */}
          <div className="mt-8">
            <div className="text-[11px] uppercase tracking-wider font-bold" style={{ color: "hsl(258 90% 78%)" }}>
              Confirmed speakers
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {speakers.map((s) => (
                <div key={s.name} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 backdrop-blur-md pl-1 pr-3 py-1">
                  <img src={s.avatar} alt="" className="h-7 w-7 rounded-full ring-1 ring-white/30" />
                  <div className="text-left">
                    <div className="text-xs font-semibold text-white leading-tight">{s.name}</div>
                    <div className="text-[10px]" style={{ color: "hsl(258 90% 80%)" }}>{s.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="/register"
              className="inline-flex items-center gap-2 bg-white text-primary-deep font-semibold px-6 py-3 rounded-xl shadow-button hover:-translate-y-0.5 transition-transform"
            >
              Apply to Pitch
              <ArrowRight size={16} />
            </a>
            <a
              href="#features"
              className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors"
            >
              View Past Demos
            </a>
          </div>
        </div>

        {/* Right: agenda card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/15 bg-white/8 backdrop-blur-xl p-6 md:p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-wider font-bold" style={{ color: "hsl(258 90% 80%)" }}>
                Agenda · 3 hours
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold rounded-full bg-emerald/20 text-emerald px-2 py-0.5">
                Live
              </span>
            </div>
            <h3 className="mt-2 text-xl font-bold text-white">BTC Demo Day #7</h3>
            <ul className="mt-5 space-y-3">
              {agenda.map((a, i) => (
                <li key={i} className="flex gap-4 items-start">
                  <div className="text-xs font-mono font-bold text-white/90 w-12 shrink-0 pt-0.5">{a.time}</div>
                  <div className="flex-1 pb-3 border-b border-white/10 last:border-0">
                    <div className="text-sm text-white font-semibold leading-tight">{a.title}</div>
                    {a.who && (
                      <div className="text-[11px] mt-0.5" style={{ color: "hsl(258 90% 78%)" }}>
                        {a.who}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between text-xs" style={{ color: "hsl(258 90% 82%)" }}>
              <span>284 / 350 RSVPs</span>
              <span>Free entry · invite-only after-party</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoDay;

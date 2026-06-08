import { UsersThree, Rocket, CalendarBlank, CurrencyInr } from "@phosphor-icons/react";
import { AnimatedStat } from "@/components/landing/AnimatedStat";

const stats = [
  { icon: UsersThree, value: 12847, suffix: "+", label: "Members" },
  { icon: Rocket, value: 634, label: "Startups" },
  { icon: CalendarBlank, value: 247, label: "Events" },
  { icon: CurrencyInr, value: 87, prefix: "₹", suffix: "Cr+", label: "Facilitated" },
];

const StatsBar = () => {
  return (
    <section id="stats" className="bg-gradient-stats relative">
      <div className="container-wide py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 rounded-2xl overflow-hidden">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-primary-darker/60 px-6 py-8 flex flex-col items-center text-center">
                <div className="mb-3 h-10 w-10 rounded-lg bg-violet-600/30 grid place-items-center text-violet-300">
                  <Icon size={20} weight="regular" aria-hidden />
                </div>
                <div className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                  <AnimatedStat value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div className="mt-1.5 text-xs md:text-sm text-violet-200">{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;

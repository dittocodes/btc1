import { Eye, UsersThree, CurrencyInr, TrendUp, Handshake, CalendarBlank, BellSimple } from "@phosphor-icons/react";

/** Static founder dashboard preview for landing hero — no auth required */
export function HeroMiniDashboard() {
  return (
    <div className="bg-white text-zinc-900 p-5 space-y-4 min-h-[380px]">
      <div>
        <div className="text-xs text-zinc-500">Welcome back, Priya</div>
        <div className="text-base font-bold mt-0.5 text-zinc-900">NexaPay · Seed · 18mo runway</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Profile views", value: "184", icon: Eye },
          { label: "Investor intros", value: "7", icon: CurrencyInr },
          { label: "GMV (mo)", value: "₹120Cr", icon: TrendUp },
        ].map((s) => (
          <div key={s.label} className="btc-card p-2.5 shadow-none hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-zinc-500 uppercase">{s.label}</span>
              <s.icon size={14} className="text-violet-600" aria-hidden />
            </div>
            <div className="text-sm font-bold mt-1">{s.value}</div>
          </div>
        ))}
      </div>
      <div className="rounded-lg border-l-4 border-l-violet-500 bg-violet-50 p-3">
        <div className="text-[10px] uppercase tracking-wider text-violet-700 font-bold">Priority</div>
        <div className="text-xs font-semibold mt-1 flex items-center gap-1">
          <Handshake size={14} className="text-violet-600" aria-hidden />
          Reply to Rahul Verma — 94% co-founder match
        </div>
        <div className="text-[10px] text-zinc-500 mt-0.5">Viewed your profile twice today</div>
      </div>
      <div className="btc-card p-3 shadow-none">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] uppercase tracking-wider font-bold text-violet-600 flex items-center gap-1">
            <CalendarBlank size={12} aria-hidden /> Demo Day #7
          </div>
          <span className="text-[9px] text-zinc-500">14 days</span>
        </div>
        <div className="text-xs font-semibold flex items-center gap-1">
          <UsersThree size={12} aria-hidden /> 284 / 350 RSVPs
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100 overflow-hidden">
          <div className="h-full bg-violet-600 rounded-full" style={{ width: "81%" }} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        {["u2", "u3", "u4", "u5"].map((id, i) => (
          <img
            key={id}
            src={`https://i.pravatar.cc/40?u=${id}`}
            alt=""
            className="h-7 w-7 rounded-full ring-2 ring-white object-cover"
            style={{ marginLeft: i === 0 ? 0 : -8 }}
          />
        ))}
        <span className="text-[10px] text-zinc-500">+42 active now</span>
        <BellSimple size={14} className="ml-auto text-zinc-400" aria-hidden />
      </div>
    </div>
  );
}

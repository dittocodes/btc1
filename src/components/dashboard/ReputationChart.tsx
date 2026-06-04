import { Card } from "@/components/ui/card";
import { reputationSeries, reputationBreakdown } from "@/mocks/dashboard";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TrendUp } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function ReputationChart() {
  const start = reputationSeries[0].reputation;
  const end = reputationSeries[reputationSeries.length - 1].reputation;
  const delta = end - start;
  const pct = ((delta / start) * 100).toFixed(1);

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-semibold flex items-center gap-2">
            <TrendUp className="h-4 w-4 text-emerald" /> Reputation this week
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Earned through helpful posts, endorsements, and mentor replies.</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">{end.toLocaleString()}</div>
          <div className="text-xs font-semibold text-emerald flex items-center justify-end gap-1">
            <TrendUp className="h-3 w-3" /> +{delta} ({pct}%)
          </div>
        </div>
      </div>

      <div className="h-40 mt-4 -mx-2">
        <ResponsiveContainer>
          <AreaChart data={reputationSeries} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="repFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
              formatter={(v: number, n: string) => [v, n === "reputation" ? "Reputation" : "Events"]}
            />
            <Area type="monotone" dataKey="reputation" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#repFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Breakdown */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {reputationBreakdown.map((b) => (
          <div key={b.label} className="rounded-lg bg-muted/40 p-3">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{b.label}</div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-lg font-bold">+{b.value}</span>
              <span
                className={cn(
                  "h-1.5 w-10 rounded-full",
                  b.color === "primary" && "bg-primary",
                  b.color === "emerald" && "bg-emerald",
                  b.color === "amber" && "bg-amber",
                  b.color === "pink" && "bg-pink",
                )}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

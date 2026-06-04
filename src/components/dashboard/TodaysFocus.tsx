import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { focusNudges, FocusNudge } from "@/mocks/dashboard";
import { Flame, Target, Envelope, ArrowRight } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const ICONS = { spark: Target, fire: Flame, target: Target, mail: Envelope };
const TONES: Record<FocusNudge["tone"], { bg: string; text: string; ring: string }> = {
  primary: { bg: "bg-primary/10", text: "text-primary", ring: "ring-primary/20" },
  emerald: { bg: "bg-emerald/10", text: "text-emerald", ring: "ring-emerald/20" },
  amber: { bg: "bg-amber/10", text: "text-amber", ring: "ring-amber/20" },
  pink: { bg: "bg-pink/10", text: "text-pink", ring: "ring-pink/20" },
};

export function TodaysFocus() {
  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-background to-pink/5 border-primary/20 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-purple flex items-center justify-center text-primary-foreground shadow-button">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-semibold leading-tight">Today's focus</h2>
            <p className="text-[11px] text-muted-foreground">AI-curated, refreshed every morning</p>
          </div>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-bold rounded-full bg-primary/15 text-primary px-2 py-1">
          {focusNudges.length} nudges
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {focusNudges.map((n, i) => {
          const Icon = ICONS[n.icon];
          const tone = TONES[n.tone];
          return (
            <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Link
                to={n.to}
                className={cn(
                  "group block rounded-xl border bg-card p-4 transition-all hover:shadow-card-hover hover:-translate-y-0.5 ring-1",
                  tone.ring,
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0", tone.bg, tone.text)}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold leading-snug">{n.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{n.body}</div>
                    <div className={cn("mt-3 inline-flex items-center gap-1 text-xs font-semibold group-hover:gap-2 transition-all", tone.text)}>
                      {n.cta} <ArrowRight className="h-3 w-3" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}

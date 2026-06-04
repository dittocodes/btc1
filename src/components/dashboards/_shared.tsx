import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CaretRight, TrendUp, TrendDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function WelcomeBar({
  greeting,
  subtitle,
  ctaLabel,
  ctaTo,
  accent,
}: {
  greeting: string;
  subtitle: string;
  ctaLabel?: string;
  ctaTo?: string;
  accent?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{greeting}</h1>
        <p className="text-muted-foreground mt-1 max-w-xl">{subtitle}</p>
        {accent}
      </div>
      {ctaLabel && ctaTo && (
        <Button asChild className="bg-primary hover:bg-primary/90 shadow-button">
          <Link to={ctaTo}>{ctaLabel}</Link>
        </Button>
      )}
    </div>
  );
}

export type Stat = {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down";
  icon?: ReactNode;
};

export function QuickStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((s, i) => (
        <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
          <Card className="p-5 hover:shadow-card-hover transition-shadow rounded-xl">
            <div className="flex items-start justify-between">
              <div className="text-xs text-muted-foreground">{s.label}</div>
              {s.icon && <div className="text-primary">{s.icon}</div>}
            </div>
            <div className="mt-2 text-2xl font-bold">{typeof s.value === "number" ? s.value.toLocaleString() : s.value}</div>
            {s.delta && (
              <div className={cn("mt-1 text-xs font-medium flex items-center gap-1", s.trend === "down" ? "text-destructive" : "text-emerald")}>
                {s.trend === "down" ? <TrendDown className="h-3 w-3" /> : <TrendUp className="h-3 w-3" />}
                {s.delta}
              </div>
            )}
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

export type PriorityAction = {
  id: string;
  title: string;
  body: string;
  cta: string;
  to: string;
  tone?: "primary" | "emerald" | "amber" | "pink";
  icon?: ReactNode;
};

const toneRing: Record<string, string> = {
  primary: "border-l-primary",
  emerald: "border-l-emerald",
  amber: "border-l-amber",
  pink: "border-l-pink",
};

export function PriorityActions({ actions }: { actions: PriorityAction[] }) {
  return (
    <Card className="p-5 rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">Priority actions</h2>
        <span className="text-xs text-muted-foreground">{actions.length} pending</span>
      </div>
      <div className="space-y-3">
        {actions.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn("flex items-start gap-4 rounded-lg border-l-4 bg-muted/30 p-4 hover:bg-muted/60 transition-colors", toneRing[a.tone ?? "primary"])}
          >
            {a.icon && <div className="mt-0.5">{a.icon}</div>}
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{a.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{a.body}</div>
            </div>
            <Button asChild size="sm" variant="outline" className="shrink-0 active:scale-[0.97]">
              <Link to={a.to}>
                {a.cta}
                <CaretRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

export function SidebarWidget({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="p-5 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          {icon}
          {title}
        </h3>
        {action}
      </div>
      {children}
    </Card>
  );
}

export function DashboardLayout({
  top,
  welcome,
  stats,
  main,
  side,
}: {
  top?: ReactNode;
  welcome: ReactNode;
  stats: ReactNode;
  main: ReactNode;
  side: ReactNode;
}) {
  return (
    <div className="container-wide py-8 space-y-8">
      {top}
      {welcome}
      {stats}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">{main}</div>
        <aside className="space-y-4">{side}</aside>
      </div>
    </div>
  );
}

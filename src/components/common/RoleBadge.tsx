import { Rocket, Code, TrendUp, PenNib, Chalkboard, Student, ShieldCheck } from "@phosphor-icons/react";
import type { Role } from "@/mocks/users";
import { cn } from "@/lib/utils";

const ROLE_META: Record<Role, { label: string; Icon: typeof Rocket; className: string }> = {
  founder: { label: "Founder", Icon: Rocket, className: "bg-red-50 text-red-700 border-red-200" },
  developer: { label: "Developer", Icon: Code, className: "bg-violet-50 text-violet-700 border-violet-200" },
  investor: { label: "Investor", Icon: TrendUp, className: "bg-blue-50 text-blue-700 border-blue-200" },
  designer: { label: "Designer", Icon: PenNib, className: "bg-pink-50 text-pink-700 border-pink-200" },
  mentor: { label: "Mentor", Icon: Chalkboard, className: "bg-green-50 text-green-700 border-green-200" },
  student: { label: "Student", Icon: Student, className: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  admin: { label: "Admin", Icon: ShieldCheck, className: "bg-zinc-100 text-zinc-700 border-zinc-200" },
};

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
  const meta = ROLE_META[role];
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border",
        meta.className,
        className,
      )}
      title={meta.label}
    >
      <Icon size={12} weight="regular" aria-hidden />
      {meta.label}
    </span>
  );
}

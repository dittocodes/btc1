import { cn } from "@/lib/utils";

const palette = [
  "bg-primary/15 text-primary",
  "bg-cyan/15 text-cyan",
  "bg-emerald/15 text-emerald",
  "bg-pink/15 text-pink",
  "bg-amber/15 text-amber",
  "bg-indigo/15 text-indigo",
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function LogoPlaceholder({ name, size = 48, className }: { name: string; size?: number; className?: string }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const tone = palette[hash(name) % palette.length];
  return (
    <div
      className={cn("rounded-xl flex items-center justify-center font-bold tracking-tight", tone, className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-label={name}
    >
      {initials}
    </div>
  );
}

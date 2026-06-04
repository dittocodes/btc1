import { Globe, Target } from "@phosphor-icons/react";
import { useAI } from "@/contexts/AIContext";
import { cn } from "@/lib/utils";

export function AIToggle() {
  const { smartMatch, toggle } = useAI();
  return (
    <button
      onClick={toggle}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors active:scale-[0.97]",
        smartMatch
          ? "bg-primary text-primary-foreground border-transparent"
          : "bg-background text-muted-foreground hover:text-foreground border-border",
      )}
      aria-pressed={smartMatch}
      title={smartMatch ? "Matched view (AI ranks for you)" : "Standard view (chronological)"}
    >
      {smartMatch ? <Target weight="fill" className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{smartMatch ? "Matched" : "Standard"}</span>
    </button>
  );
}

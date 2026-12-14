import { memo } from "react";
import { Star, Chalkboard } from "@phosphor-icons/react";
import type { Mentor } from "@/mocks/mentors";
import { getUser } from "@/mocks/users";
import { cn } from "@/lib/utils";

export interface MentorCardProps {
  mentor: Mentor;
  compact?: boolean;
  preview?: boolean;
}

export const MentorCard = memo(function MentorCard({ mentor, compact = false, preview = false }: MentorCardProps) {
  const user = getUser(mentor.userId);

  return (
    <article className={cn("btc-card", compact && "p-4")}>
      <div className="flex items-center gap-3">
        <img src={user.avatarUrl} alt={user.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-violet-100" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-zinc-900 truncate">{user.name}</h3>
          <p className="text-xs text-zinc-600 truncate">{mentor.expertise?.[0] ?? "Mentorship"}</p>
          <div className="flex items-center gap-1 mt-0.5 text-amber-600">
            <Star size={12} weight="fill" aria-hidden />
            <span className="text-xs font-semibold">{(mentor.rating ?? 0).toFixed(1)}</span>
            <span className="text-xs text-zinc-400">· {mentor.sessions} sessions</span>
          </div>
        </div>
        <Chalkboard size={20} className="text-violet-500 shrink-0" aria-hidden />
      </div>
      {!compact && <p className="mt-3 text-sm text-zinc-600 line-clamp-2">{mentor.bio}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(mentor.expertise ?? []).slice(0, 3).map((e) => (
          <span key={e} className="text-[10px] font-medium rounded-full bg-violet-50 text-violet-700 px-2 py-0.5">{e}</span>
        ))}
      </div>
      {!preview && (
        <p className="mt-3 text-sm font-semibold text-zinc-800">From ₹{(mentor.pricePerHour ?? 0).toLocaleString("en-IN")}/hr</p>
      )}
    </article>
  );
});

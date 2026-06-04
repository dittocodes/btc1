import { memo } from "react";
import type { CofounderMatch } from "@/mocks/cofounders";
import { getUser } from "@/mocks/users";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";

export interface CofounderMatchCardProps {
  match: CofounderMatch;
  preview?: boolean;
}

export const CofounderMatchCard = memo(function CofounderMatchCard({ match, preview = false }: CofounderMatchCardProps) {
  const user = getUser(match.userId);

  return (
    <article className="btc-card">
      <div className="flex items-center gap-3">
        <img src={user.avatar} alt={user.name} className="h-12 w-12 rounded-full ring-2 ring-violet-100 object-cover" />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-zinc-900 truncate">{user.name}</div>
          <div className="text-xs text-zinc-600 truncate">{user.role} · Bengaluru</div>
        </div>
        <MatchScoreRing score={match.score} size={48} />
      </div>
      <p className="mt-3 text-sm text-zinc-600 line-clamp-2">Brings: {match.theyBring.join(", ")}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {match.sharedInterests.map((t) => (
          <span key={t} className="text-[10px] font-medium rounded-full bg-violet-50 text-violet-700 px-2 py-0.5">{t}</span>
        ))}
      </div>
      {!preview && (
        <div className="mt-4 flex gap-2">
          <button type="button" className="flex-1 btc-btn-primary text-sm py-2">Connect</button>
          <button type="button" className="btc-btn-secondary text-sm py-2 px-4">Skip</button>
        </div>
      )}
    </article>
  );
});

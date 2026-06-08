import { memo } from "react";
import { Link } from "react-router-dom";
import { Suitcase, Student, Handshake, Laptop, BookmarkSimple, MapPin, CurrencyInr } from "@phosphor-icons/react";
import type { Listing, ListingType } from "@/mocks/jobs";
import { MatchScoreRing } from "@/components/common/MatchScoreRing";
import { cn } from "@/lib/utils";

const TYPE_META: Record<ListingType, { label: string; color: string; Icon: typeof Suitcase }> = {
  job: { label: "Full-Time", color: "bg-green-50 text-green-700 border-green-200", Icon: Suitcase },
  internship: { label: "Internship", color: "bg-blue-50 text-blue-700 border-blue-200", Icon: Student },
  collab: { label: "Collab", color: "bg-teal-50 text-teal-700 border-teal-200", Icon: Handshake },
  freelance: { label: "Freelance", color: "bg-amber-50 text-amber-700 border-amber-200", Icon: Laptop },
};

export interface TalentCardProps {
  listing: Listing;
  showMatch?: boolean;
  compact?: boolean;
  saved?: boolean;
  applied?: boolean;
  onSave?: () => void;
  onApply?: () => void;
  preview?: boolean;
}

export const TalentCard = memo(function TalentCard({
  listing,
  showMatch = false,
  compact = false,
  saved,
  applied,
  onSave,
  onApply,
  preview = false,
}: TalentCardProps) {
  const meta = TYPE_META[listing.type] ?? TYPE_META.job;
  const Icon = meta.Icon;
  const tags = listing.tags ?? [];

  return (
    <article className={cn("btc-card flex flex-col", compact && "p-4")}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-violet-50 grid place-items-center text-xl">{listing.logo}</div>
          <div className="min-w-0">
            <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border", meta.color)}>
              <Icon size={12} weight="regular" aria-hidden />
              {meta.label}
            </span>
            <h3 className="font-semibold text-zinc-900 leading-tight mt-1 truncate">{listing.title}</h3>
            <p className="text-sm text-zinc-600">{listing.company}</p>
          </div>
        </div>
        {showMatch && <MatchScoreRing score={listing.matchScore} size={44} />}
      </div>
      {!compact && <p className="mt-3 text-sm text-zinc-600 line-clamp-2">{listing.desc}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.slice(0, 4).map((t) => (
          <span key={t} className="text-[10px] font-medium rounded-full bg-zinc-100 text-zinc-700 px-2 py-0.5">{t}</span>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 gap-2">
        <span className="flex items-center gap-1 truncate">
          <MapPin size={12} aria-hidden />
          {listing.remote ? "Remote" : listing.location}
        </span>
        <span className="flex items-center gap-0.5 font-semibold text-zinc-800 shrink-0">
          <CurrencyInr size={12} aria-hidden />
          {listing.comp}
        </span>
      </div>
      {!preview && (
        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-zinc-100">
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              aria-label={saved ? "Remove from saved" : "Save listing"}
              className="h-9 w-9 rounded-lg border border-zinc-200 flex items-center justify-center hover:border-violet-200"
            >
              <BookmarkSimple size={18} weight={saved ? "fill" : "regular"} className={saved ? "text-violet-600" : "text-zinc-500"} />
            </button>
          )}
          {applied ? (
            <span className="flex-1 text-center text-xs font-semibold text-green-600 bg-green-50 py-2 rounded-lg">Applied</span>
          ) : onApply ? (
            <button type="button" onClick={onApply} className="flex-1 btc-btn-primary text-sm py-2">
              Apply
            </button>
          ) : (
            <Link to="/app/talent" className="flex-1 btc-btn-primary text-sm py-2 text-center">
              View
            </Link>
          )}
        </div>
      )}
    </article>
  );
});

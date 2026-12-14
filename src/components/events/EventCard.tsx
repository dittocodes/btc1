import { memo } from "react";
import { CalendarBlank, MapPin, UsersThree } from "@phosphor-icons/react";
import type { Event } from "@/mocks/events";
import { cn } from "@/lib/utils";

export interface EventCardProps {
  event: Event;
  compact?: boolean;
  preview?: boolean;
}

export const EventCard = memo(function EventCard({ event, compact = false, preview = false }: EventCardProps) {
  const date = new Date(event.date);
  const dateStr = date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });

  return (
    <article className={cn("btc-card overflow-hidden p-0", compact && "text-sm")}>
      <div className="h-20 flex items-center justify-center text-4xl" style={{ background: event.cover }}>
        {event.emoji}
      </div>
      <div className={cn("p-5", compact && "p-4")}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-violet-600">{event.category}</span>
          <span className="text-xs text-zinc-500 flex items-center gap-1">
            <CalendarBlank size={12} aria-hidden />
            {dateStr}
          </span>
        </div>
        <h3 className="mt-1 font-semibold text-zinc-900 leading-tight">{event.title}</h3>
        {!compact && <p className="mt-1.5 text-sm text-zinc-600 line-clamp-2">{event.desc}</p>}
        <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} aria-hidden />
            {event.online ? "Online" : (event.location ?? "Bengaluru").split(",")[0]}
          </span>
          <span className="flex items-center gap-1 font-semibold text-zinc-800">
            <UsersThree size={12} aria-hidden />
            {event.rsvpCount}/{event.capacity}
          </span>
        </div>
        {!preview && (
          <button type="button" className="mt-4 w-full btc-btn-primary text-sm py-2">
            RSVP
          </button>
        )}
      </div>
    </article>
  );
});

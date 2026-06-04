import { Link } from "react-router-dom";
import { Flame } from "@phosphor-icons/react";
import { threads } from "@/mocks/forum";

function isRecent(postedAt: string): boolean {
  const h = parseInt(postedAt, 10);
  if (postedAt.includes("h")) return h <= 48;
  if (postedAt.includes("d")) return h <= 2;
  return true;
}

export function TrendingTopics() {
  const trending = [...threads]
    .filter((t) => t.trending || isRecent(t.postedAt))
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, 5);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 text-xs font-semibold text-violet-600 uppercase tracking-wider">
        <Flame size={14} aria-hidden /> Trending in BTC
      </div>
      {trending.map((t) => (
        <Link
          key={t.id}
          to={`/app/forum/${t.id}`}
          className="block text-sm hover:text-violet-600 transition-colors"
        >
          <span className="line-clamp-1">{t.title}</span>
          <span className="text-[10px] text-zinc-500">{t.upvotes} upvotes</span>
        </Link>
      ))}
    </div>
  );
}

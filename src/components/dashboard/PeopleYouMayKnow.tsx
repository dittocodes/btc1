import { Link } from "react-router-dom";
import { jaccardSimilarity } from "@/services/matching";
import { users, type User } from "@/mocks/users";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { UserPlus } from "@phosphor-icons/react";

function scorePair(me: User, other: User): number {
  const mySkills = new Set(me.skills.map((s) => s.name.toLowerCase()));
  const theirSkills = new Set(other.skills.map((s) => s.name.toLowerCase()));
  const skill = jaccardSimilarity(mySkills, theirSkills);
  const sector = me.openTo.some((o) => other.openTo.join(" ").toLowerCase().includes(o.toLowerCase())) ? 0.3 : 0;
  return skill + sector;
}

export function PeopleYouMayKnow() {
  const { user } = useAuth();
  const suggestions = users
    .filter((u) => u.id !== user.id && u.role !== "admin")
    .map((u) => ({ user: u, score: scorePair(user, u) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="space-y-3">
      {suggestions.map(({ user: u }) => (
        <div key={u.id} className="flex items-center gap-2">
          <img src={u.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{u.name}</div>
            <div className="text-[10px] text-zinc-500 truncate">{u.title}</div>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 h-8 px-2">
            <Link to={`/app/profile/${u.slug}`}>
              <UserPlus size={14} className="mr-0.5" aria-hidden /> View
            </Link>
          </Button>
        </div>
      ))}
    </div>
  );
}

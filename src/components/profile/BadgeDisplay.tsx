import {
  UserPlus,
  Star,
  UsersThree,
  SealCheck,
  Flame,
  Handshake,
  Crown,
  Rocket,
  CalendarBlank,
  Chalkboard,
  Suitcase,
} from "@phosphor-icons/react";
import type { User } from "@/mocks/users";
import { calculateCompleteness } from "@/services/profileCompleteness";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type BadgeId =
  | "new_member"
  | "profile_starter"
  | "community_member"
  | "verified_builder"
  | "active_contributor"
  | "community_builder"
  | "champion"
  | "event_host"
  | "mentor_pro"
  | "first_hire";

const BADGE_META: Record<
  BadgeId,
  { label: string; criteria: string; Icon: typeof Star; className: string }
> = {
  new_member: { label: "New Member", criteria: "Approved member", Icon: UserPlus, className: "bg-zinc-100 text-zinc-700" },
  profile_starter: { label: "Profile Starter", criteria: "50% profile complete", Icon: Star, className: "bg-blue-50 text-blue-700" },
  community_member: { label: "Community Member", criteria: "75% profile complete", Icon: UsersThree, className: "bg-violet-50 text-violet-700" },
  verified_builder: { label: "Verified Builder", criteria: "100% + LinkedIn verified", Icon: SealCheck, className: "bg-green-50 text-green-700" },
  active_contributor: { label: "Active Contributor", criteria: "200+ reputation", Icon: Flame, className: "bg-amber-50 text-amber-700" },
  community_builder: { label: "Community Builder", criteria: "500+ reputation", Icon: Handshake, className: "bg-violet-50 text-violet-700" },
  champion: { label: "Community Champion", criteria: "1000+ reputation", Icon: Crown, className: "bg-amber-100 text-amber-800" },
  event_host: { label: "Event Host", criteria: "Hosted first approved event", Icon: CalendarBlank, className: "bg-indigo-50 text-indigo-700" },
  mentor_pro: { label: "Mentor Pro", criteria: "10 completed sessions", Icon: Chalkboard, className: "bg-green-50 text-green-700" },
  first_hire: { label: "First Hire", criteria: "First offer via Talent Board", Icon: Suitcase, className: "bg-teal-50 text-teal-700" },
};

export function getEarnedBadges(user: User, extras?: { hostedEvent?: boolean; mentorSessions?: number; firstHire?: boolean }): BadgeId[] {
  const { score } = calculateCompleteness(user);
  const badges: BadgeId[] = ["new_member"];
  if (score >= 50) badges.push("profile_starter");
  if (score >= 75) badges.push("community_member");
  const hasLinkedIn = !!user.links?.linkedin;
  const hasGithub = !!user.links?.github;
  const needsGithub = ["developer", "designer", "student"].includes(user.role);
  if (score >= 100 && hasLinkedIn && (!needsGithub || hasGithub)) badges.push("verified_builder");
  if (user.reputation >= 200) badges.push("active_contributor");
  if (user.reputation >= 500) badges.push("community_builder");
  if (user.reputation >= 1000) badges.push("champion");
  if (extras?.hostedEvent) badges.push("event_host");
  if ((extras?.mentorSessions ?? 0) >= 10) badges.push("mentor_pro");
  if (extras?.firstHire) badges.push("first_hire");
  return badges;
}

export function BadgeDisplay({ user, className, limit }: { user: User; className?: string; limit?: number }) {
  const earned = getEarnedBadges(user).slice(0, limit);
  return (
    <TooltipProvider>
      <div className={cn("flex flex-wrap gap-1.5", className)}>
        {earned.map((id) => {
          const m = BADGE_META[id];
          const Icon = m.Icon;
          return (
            <Tooltip key={id}>
              <TooltipTrigger asChild>
                <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full", m.className)}>
                  <Icon size={12} weight={id === "profile_starter" ? "fill" : "regular"} aria-hidden />
                  {m.label}
                </span>
              </TooltipTrigger>
              <TooltipContent>{m.criteria}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

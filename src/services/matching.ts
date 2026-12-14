import type { User } from "@/mocks/users";
import type { Listing } from "@/mocks/jobs";
import type { Event } from "@/mocks/events";
import type { Mentor } from "@/mocks/mentors";
import type { CofounderMatch } from "@/mocks/cofounders";
import type { Thread } from "@/mocks/forum";

export function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (!setA.size && !setB.size) return 0;
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size > 0 ? intersection.size / union.size : 0;
}

export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 0.5;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

export interface MatchResult {
  score: number;
  breakdown: Record<string, number>;
}

export interface UserProfile {
  techStack?: string[];
  yearsExperience?: number;
  location?: string;
  reputation?: number;
  lastActiveAt?: string;
  interests?: string[];
  role?: string;
}

export function matchTalent(userProfile: UserProfile, listing: Listing & { requiredSkills?: string[]; preferredSkills?: string[]; experienceMin?: number; experienceMax?: number; isRemote?: boolean }): MatchResult {
  const userSkills = new Set((userProfile.techStack || []).map((s) => s.toLowerCase()));
  const required = new Set((listing.requiredSkills || listing.tags || []).map((s) => s.toLowerCase()));
  const preferred = new Set((listing.preferredSkills || []).map((s) => s.toLowerCase()));

  const reqMatch = required.size > 0 ? jaccardSimilarity(userSkills, required) : 0.5;
  const prefBonus = preferred.size > 0 ? [...userSkills].filter((s) => preferred.has(s)).length / preferred.size * 0.3 : 0;
  const skillScore = Math.min(1, reqMatch + prefBonus);

  const userYrs = userProfile.yearsExperience || 0;
  const mid = ((listing.experienceMin || 0) + (listing.experienceMax || 10)) / 2;
  const rng = Math.max((listing.experienceMax || 10) - (listing.experienceMin || 0), 1);
  const expScore = Math.exp(-0.5 * Math.pow((userYrs - mid) / (rng / 2), 2));

  const locScore = listing.remote
    ? 0.9
    : userProfile.location?.toLowerCase().includes((listing.location || "").toLowerCase())
      ? 1.0
      : 0.2;

  const repScore = normalize(userProfile.reputation || 0, 0, 1000);
  const lastActive = userProfile.lastActiveAt ? new Date(userProfile.lastActiveAt) : null;
  const daysInactive = lastActive ? (Date.now() - lastActive.getTime()) / (1000 * 86400) : 30;
  const recency = Math.max(0, 1 - daysInactive / 90);

  const total = skillScore * 0.35 + expScore * 0.2 + locScore * 0.15 + repScore * 0.15 + recency * 0.15;
  return {
    score: Math.min(Math.round(total * 100), 100),
    breakdown: {
      skillMatch: Math.round(skillScore * 100),
      experience: Math.round(expScore * 100),
      location: Math.round(locScore * 100),
      reputation: Math.round(repScore * 100),
      recency: Math.round(recency * 100),
    },
  };
}

export function matchCofounder(profileA: UserProfile & { skillsOffered?: string[]; skillsNeeded?: string[]; sector?: string; stage?: string; commitment?: string; vision?: string }, profileB: UserProfile & { skillsOffered?: string[]; skillsNeeded?: string[]; sector?: string; stage?: string; commitment?: string; vision?: string }): MatchResult {
  const offA = new Set((profileA.skillsOffered || []).map((s) => s.toLowerCase()));
  const needA = new Set((profileA.skillsNeeded || []).map((s) => s.toLowerCase()));
  const offB = new Set((profileB.skillsOffered || []).map((s) => s.toLowerCase()));
  const needB = new Set((profileB.skillsNeeded || []).map((s) => s.toLowerCase()));

  const aMet = needA.size > 0 ? [...needA].filter((s) => offB.has(s)).length / needA.size : 0.5;
  const bMet = needB.size > 0 ? [...needB].filter((s) => offA.has(s)).length / needB.size : 0.5;
  const overlap = offA.size + offB.size > 0 ? [...offA].filter((s) => offB.has(s)).length / new Set([...offA, ...offB]).size : 0;
  const skillComp = ((aMet + bMet) / 2) * (1 - overlap * 0.5);

  const ADJACENT: Record<string, string[]> = {
    fintech: ["banking", "payments", "insurance"],
    healthtech: ["biotech", "medtech"],
    saas: ["devtools", "cloud", "enterprise"],
    edtech: ["hrtech", "training"],
  };
  const sA = (profileA.sector || "").toLowerCase();
  const sB = (profileB.sector || "").toLowerCase();
  const domain = sA === sB ? 1.0 : ADJACENT[sA]?.includes(sB) ? 0.7 : 0.3;

  const STAGES = ["idea", "pre_seed", "seed", "series_a", "growth"];
  const iA = STAGES.indexOf(profileA.stage || "idea");
  const iB = STAGES.indexOf(profileB.stage || "idea");
  const stage = Math.max(0, 1 - Math.abs(iA - iB) * 0.35);

  const commit = profileA.commitment === profileB.commitment ? 1.0 : 0.5;
  const stop = new Set(["the", "a", "is", "and", "to", "for", "in", "of", "we", "i", "our"]);
  const vA = new Set((profileA.vision || "").toLowerCase().split(" ").filter((w) => !stop.has(w) && w.length > 2));
  const vB = new Set((profileB.vision || "").toLowerCase().split(" ").filter((w) => !stop.has(w) && w.length > 2));
  const vision = vA.size && vB.size ? jaccardSimilarity(vA, vB) : 0.4;
  const loc =
    profileA.location && profileB.location && profileA.location.toLowerCase().includes(profileB.location.toLowerCase())
      ? 1.0
      : 0.5;

  const total = skillComp * 0.3 + domain * 0.2 + stage * 0.15 + commit * 0.1 + vision * 0.1 + loc * 0.05 + 0.8 * 0.05;
  return {
    score: Math.round(total * 100),
    breakdown: {
      skillComplementarity: Math.round(skillComp * 100),
      domain: Math.round(domain * 100),
      stage: Math.round(stage * 100),
      commitment: Math.round(commit * 100),
      vision: Math.round(vision * 100),
    },
  };
}

export function matchMentor(userProfile: UserProfile, mentor: Mentor): MatchResult {
  const userInterests = new Set([...(userProfile.techStack || []), ...(userProfile.interests || [])].map((s) => s.toLowerCase()));
  const expertise = new Set((mentor.expertise || []).map((s) => s.toLowerCase()));
  const expertiseMatch = jaccardSimilarity(userInterests, expertise);
  const ratingScore = normalize(mentor.rating || 0, 3.0, 5.0);
  const volumeScore = normalize(mentor.sessions || 0, 0, 500);
  const priceScore = 1.0 - normalize(mentor.pricePerHour || 2000, 500, 5000);
  const total = expertiseMatch * 0.4 + ratingScore * 0.25 + volumeScore * 0.15 + priceScore * 0.1 + 0.7 * 0.1;
  return {
    score: Math.round(total * 100),
    breakdown: {
      expertise: Math.round(expertiseMatch * 100),
      rating: Math.round(ratingScore * 100),
      experience: Math.round(volumeScore * 100),
      affordability: Math.round(priceScore * 100),
    },
  };
}

export function matchEvent(userProfile: UserProfile, event: Event & { category?: string; tags?: string[]; startTime?: string; rsvpCount?: number; maxAttendees?: number }): MatchResult {
  const ROLE_CATS: Record<string, string[]> = {
    founder: ["demo_day", "fireside", "panel", "social"],
    developer: ["workshop", "hackathon", "meetup"],
    student: ["workshop", "hackathon", "social"],
    investor: ["demo_day", "panel"],
    designer: ["workshop", "meetup"],
    mentor: ["workshop", "panel", "fireside"],
  };
  const catKey = (event.category || "").toLowerCase().replace(/\s/g, "_");
  const preferred = ROLE_CATS[userProfile.role || "developer"] || [];
  const catScore = preferred.some((p) => catKey.includes(p.replace("_", ""))) ? 1.0 : 0.3;
  const userInterests = new Set((userProfile.interests || []).map((s) => s.toLowerCase()));
  const eventTags = new Set((event.tags || []).map((s) => s.toLowerCase()));
  const tagScore = eventTags.size > 0 ? jaccardSimilarity(userInterests, eventTags) : 0.4;
  const popScore = event.maxAttendees ? normalize(event.rsvpCount || event.rsvpCount || 0, 0, event.capacity || event.maxAttendees) * 0.8 + 0.2 : 0.5;
  const daysUntil = event.startTime || event.date ? (new Date(event.startTime || event.date).getTime() - Date.now()) / (1000 * 86400) : 30;
  const recency = daysUntil < 0 ? 0.1 : daysUntil < 7 ? 1.0 : daysUntil < 30 ? 0.7 : 0.4;
  const total = catScore * 0.35 + tagScore * 0.25 + popScore * 0.2 + recency * 0.2;
  return {
    score: Math.round(total * 100),
    breakdown: {
      categoryFit: Math.round(catScore * 100),
      interests: Math.round(tagScore * 100),
      popularity: Math.round(popScore * 100),
      timing: Math.round(recency * 100),
    },
  };
}

export function matchForumThread(userProfile: UserProfile, thread: Thread): MatchResult {
  const userInterests = new Set([...(userProfile.interests || []), ...(userProfile.techStack || [])].map((s) => s.toLowerCase()));
  const tags = new Set((thread.tags || []).map((s) => s.toLowerCase()));
  const tagScore = jaccardSimilarity(userInterests, tags);
  const popScore = normalize(thread.upvotes || 0, 0, 500);
  const total = tagScore * 0.5 + popScore * 0.3 + 0.5 * 0.2;
  return { score: Math.round(total * 100), breakdown: { tags: Math.round(tagScore * 100), popularity: Math.round(popScore * 100) } };
}

export function matchMarketplace(userProfile: UserProfile, product: { tags?: string[]; techStack?: string[]; rating?: number }): MatchResult {
  const userSkills = new Set([...(userProfile.techStack || [])].map((s) => s.toLowerCase()));
  const tags = new Set([...(product.tags || []), ...(product.techStack || [])].map((s) => s.toLowerCase()));
  const tagScore = jaccardSimilarity(userSkills, tags);
  const ratingScore = normalize(product.rating || 4, 3, 5);
  const total = tagScore * 0.6 + ratingScore * 0.25 + 0.6 * 0.15;
  return { score: Math.round(total * 100), breakdown: { skills: Math.round(tagScore * 100), rating: Math.round(ratingScore * 100) } };
}

export type FeedItemType = "talent" | "event" | "cofounder" | "mentor" | "forum" | "marketplace" | "fund";

const MATCHERS: Partial<Record<FeedItemType, (user: UserProfile, item: unknown) => MatchResult>> = {
  talent: (u, i) => matchTalent(u, i as Listing),
  event: (u, i) => matchEvent(u, i as Event),
  cofounder: (u, i) => matchCofounder(u, i as UserProfile),
  mentor: (u, i) => matchMentor(u, i as Mentor),
  forum: (u, i) => matchForumThread(u, i as Thread),
  marketplace: (u, i) => matchMarketplace(u, i as { tags?: string[] }),
};

export function userToProfile(user: User): UserProfile {
  return {
    techStack: (user.skills ?? []).map((s) => s.name),
    location: user.location,
    reputation: user.reputation,
    interests: user.openTo ?? [],
    role: user.role,
    yearsExperience: user.role === "developer" ? 5 : 2,
  };
}

export function personalizeFeed<T>(
  userProfile: UserProfile,
  items: T[],
  itemType: FeedItemType,
  minScore = 0,
): (T & { matchScore: number; matchBreakdown: Record<string, number> })[] {
  const matcher = MATCHERS[itemType];
  if (!matcher) return items as (T & { matchScore: number; matchBreakdown: Record<string, number> })[];
  return items
    .map((item) => {
      const r = matcher(userProfile, item);
      return { ...item, matchScore: r.score, matchBreakdown: r.breakdown };
    })
    .filter((item) => item.matchScore >= minScore)
    .sort((a, b) => b.matchScore - a.matchScore);
}

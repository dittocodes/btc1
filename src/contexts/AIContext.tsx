import { createContext, useContext, useState, ReactNode } from "react";
import type { User, Role } from "@/mocks/users";
import { personalizeFeed, userToProfile, type FeedItemType } from "@/services/matching";

type AIContextValue = {
  smartMatch: boolean;
  toggle: () => void;
  setSmartMatch: (v: boolean) => void;
};

const AIContext = createContext<AIContextValue | undefined>(undefined);

export function AIProvider({ children }: { children: ReactNode }) {
  const [smartMatch, setSmartMatch] = useState(true);
  return (
    <AIContext.Provider value={{ smartMatch, toggle: () => setSmartMatch((v) => !v), setSmartMatch }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() {
  const ctx = useContext(AIContext);
  if (!ctx) throw new Error("useAI must be used inside AIProvider");
  return ctx;
}

// ─────────────────────────── Match scoring helpers ───────────────────────────

const ROLE_TAG_AFFINITY: Record<Role, string[]> = {
  founder: ["fundraising", "founder", "co-founder", "growth", "0→1", "fintech", "hiring"],
  developer: ["go", "rust", "typescript", "postgres", "oss", "engineering", "infra", "ml", "python"],
  investor: ["fintech", "devtools", "climate", "seed", "series", "ai", "saas"],
  designer: ["design", "brand", "figma", "framer", "design systems", "typography"],
  mentor: ["leadership", "scaling", "org design", "hiring", "mentorship"],
  student: ["intern", "internship", "hackathon", "learning", "junior", "ml", "python"],
  admin: [],
};

function scoreItem(user: User, item: any): number {
  // Prefer the item's own matchScore if present
  if (typeof item?.matchScore === "number") return item.matchScore;
  if (typeof item?.score === "number") return item.score;

  const affinity = ROLE_TAG_AFFINITY[user.role] ?? [];
  const haystack = [
    ...(item?.tags ?? []),
    item?.title,
    item?.category,
    item?.sector,
    item?.type,
    item?.body,
    item?.desc,
    item?.tagline,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let hits = 0;
  for (const a of affinity) if (haystack.includes(a.toLowerCase())) hits++;
  // Skill overlap
  const skillNames = (user.skills ?? []).map((s) => s.name.toLowerCase());
  for (const s of skillNames) if (haystack.includes(s)) hits += 2;

  const base = 45 + hits * 9;
  return Math.max(20, Math.min(98, base));
}

/**
 * Returns items with match scores; re-ranked when smartMatch is on.
 */
export function getMatchedContent<T extends Record<string, any>>(
  items: T[],
  user: User,
  smartMatch: boolean,
  itemType: FeedItemType = "talent",
): (T & { _matchScore: number; matchScore?: number })[] {
  if (!smartMatch) {
    return items.map((it) => ({
      ...it,
      _matchScore: typeof it.matchScore === "number" ? it.matchScore : scoreItem(user, it),
    }));
  }
  const profile = userToProfile(user);
  const ranked = personalizeFeed(profile, items, itemType);
  return ranked.map((it) => ({ ...it, _matchScore: it.matchScore }));
}

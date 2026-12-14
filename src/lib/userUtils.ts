import type { User } from "@/mocks/users";
import { getUser, users } from "@/mocks/users";

const PLACEHOLDER_USER: User = {
  id: "unknown",
  slug: "member",
  name: "Member",
  role: "developer",
  title: "Community member",
  avatarUrl: "https://i.pravatar.cc/150?u=member",
  coverGradient: "var(--gradient-cover)",
  bio: "",
  location: "Bengaluru",
  reputation: 0,
  verified: false,
  openTo: [],
  skills: [],
  links: {},
  stats: { followers: 0, following: 0, posts: 0 },
};

/** Resolve a user by id without throwing; never returns undefined. */
export function getUserSafe(id?: string | null): User {
  if (!id) return PLACEHOLDER_USER;
  return getUser(id) ?? users.find((u) => u.slug === id) ?? PLACEHOLDER_USER;
}

export function profilePath(user: { slug?: string } | null | undefined): string {
  if (user?.slug) return `/app/profile/${user.slug}`;
  return "/app/profile/member";
}

export function userInitial(name?: string | null): string {
  const trimmed = name?.trim();
  return trimmed?.[0]?.toUpperCase() ?? "?";
}

export function firstName(name?: string | null, fallback = "there"): string {
  const part = (name ?? "").trim().split(/\s+/)[0];
  return part || fallback;
}

/** Ensure API / sparse payloads satisfy UI expectations. */
export function normalizeUserPayload(data: Record<string, unknown>, fallback: User): User {
  const linksRaw = data.links;
  const links =
    linksRaw && typeof linksRaw === "object" && !Array.isArray(linksRaw)
      ? (linksRaw as User["links"])
      : { ...fallback.links };

  const statsRaw = data.stats;
  const stats =
    statsRaw && typeof statsRaw === "object" && !Array.isArray(statsRaw)
      ? {
          followers: Number((statsRaw as User["stats"]).followers ?? 0),
          following: Number((statsRaw as User["stats"]).following ?? 0),
          posts: Number((statsRaw as User["stats"]).posts ?? 0),
        }
      : { ...fallback.stats };

  return {
    ...fallback,
    id: String(data.id ?? fallback.id),
    slug: String(data.slug ?? fallback.slug),
    name: String(data.name ?? fallback.name ?? "Member"),
    role: (data.role as User["role"]) ?? fallback.role,
    title: String(data.title ?? fallback.title ?? ""),
    company: data.company ? String(data.company) : fallback.company,
    avatarUrl: String(data.avatarUrl ?? fallback.avatarUrl),
    coverGradient: String(data.coverGradient ?? fallback.coverGradient),
    bio: String(data.bio ?? fallback.bio ?? ""),
    location: String(data.location ?? fallback.location ?? ""),
    reputation: Number(data.reputation ?? fallback.reputation ?? 0),
    verified: Boolean(data.verified ?? fallback.verified),
    openTo: Array.isArray(data.openTo) ? (data.openTo as string[]) : [...(fallback.openTo ?? [])],
    skills: Array.isArray(data.skills) ? (data.skills as User["skills"]) : [...(fallback.skills ?? [])],
    links,
    stats,
    github: (data.github as User["github"]) ?? fallback.github,
    projects: Array.isArray(data.projects) ? (data.projects as User["projects"]) : fallback.projects,
    endorsements: Array.isArray(data.endorsements)
      ? (data.endorsements as User["endorsements"])
      : fallback.endorsements,
    startup: (data.startup as User["startup"]) ?? fallback.startup,
    fund: (data.fund as User["fund"]) ?? fallback.fund,
    mentorStats: (data.mentorStats as User["mentorStats"]) ?? fallback.mentorStats,
    studentInfo: (data.studentInfo as User["studentInfo"]) ?? fallback.studentInfo,
    designerInfo: (data.designerInfo as User["designerInfo"]) ?? fallback.designerInfo,
  };
}

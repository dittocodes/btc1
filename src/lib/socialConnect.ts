import { api } from "@/api/client";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";

export function mockLinkedInPreview(url: string): Record<string, unknown> {
  const handle = url.replace(/\/$/, "").split("/").filter(Boolean).pop() || "professional";
  return {
    name: handle.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    headline: "Senior professional · Bengaluru",
    summary: "Experienced builder in the Bengaluru tech ecosystem.",
    company: "BTC Community",
    skills: ["Product", "Strategy", "Fintech"],
  };
}

export function mockGitHubStats(username: string): Record<string, unknown> {
  const user = username.replace(/^@/, "");
  return {
    username: user,
    name: user.charAt(0).toUpperCase() + user.slice(1),
    bio: "Developer on GitHub",
    public_repos: 12,
    followers: 48,
    stars: 120,
    top_repos: [{ name: "btc-demo", stars: 42 }],
    languages: { TypeScript: 40, Python: 35, Go: 25 },
  };
}

export async function fetchLinkedInPreview(url: string): Promise<Record<string, unknown>> {
  if (isDemoMode && !hasAuthToken()) {
    return mockLinkedInPreview(url);
  }
  try {
    return await api.get<Record<string, unknown>>(`/api/users/linkedin-preview?url=${encodeURIComponent(url)}`);
  } catch {
    if (isDemoMode) return mockLinkedInPreview(url);
    throw new Error("Could not fetch LinkedIn profile");
  }
}

export async function fetchGitHubStats(username: string): Promise<Record<string, unknown>> {
  const user = username.replace(/^@/, "");
  if (isDemoMode && !hasAuthToken()) {
    return mockGitHubStats(user);
  }
  try {
    return await api.get<Record<string, unknown>>(`/api/users/github-stats?username=${encodeURIComponent(user)}`);
  } catch {
    if (isDemoMode) return mockGitHubStats(user);
    throw new Error("GitHub user not found");
  }
}

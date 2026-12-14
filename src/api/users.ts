import { getAuthToken } from "@/lib/demoMode";
import { api, featureFlags } from "./client";
import type { User } from "@/mocks/users";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

function formatDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((x: { msg?: string }) => x.msg || "").filter(Boolean).join(" ") || "Invalid request";
  return "Request failed";
}

export type ProfileUpdatePayload = {
  name?: string;
  title?: string;
  company?: string;
  bio?: string;
  location?: string;
  openTo?: string[];
  skills?: { name: string; level: number }[];
  avatarUrl?: string;
  coverGradient?: string;
  links?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    website?: string;
  };
};

export const usersApi = {
  enabled: featureFlags.USE_API_USERS,

  getBySlug: (slug: string) => api.get<User>("/api/users/" + encodeURIComponent(slug)),

  getStats: () =>
    api.get<{ reputation: number; followers: number; following: number; posts: number }>("/api/users/me/stats"),

  updateMe: (payload: ProfileUpdatePayload) => api.patch<User>("/api/users/me", payload),

  uploadAvatar: async (file: File): Promise<{ avatarUrl: string }> => {
    const token = getAuthToken();
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE_URL}/api/users/me/avatar`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    const data = (await res.json().catch(() => ({}))) as { detail?: unknown; avatarUrl?: string };
    if (!res.ok) {
      throw new Error(formatDetail(data.detail) || `Upload failed: ${res.status}`);
    }
    return { avatarUrl: data.avatarUrl! };
  },

  removeAvatar: () => api.del<{ avatarUrl: string }>("/api/users/me/avatar"),

  linkedinPreview: (url: string) =>
    api.get<Record<string, unknown>>(`/api/users/linkedin-preview?url=${encodeURIComponent(url)}`),

  githubStats: (username: string) =>
    api.get<Record<string, unknown>>(`/api/users/github-stats?username=${encodeURIComponent(username)}`),

  addReputation: (action: string, points: number) =>
    api.post<{ reputation: number }>("/api/users/reputation", { action, points }),
};

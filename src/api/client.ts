import { getAuthToken } from "@/lib/demoMode";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

function formatDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((x: { msg?: string }) => x.msg || "").filter(Boolean).join(" ") || "Invalid request";
  return "Request failed";
}

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  const token = getAuthToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Cannot reach the server (${API_BASE_URL}). Check your internet connection or try again later.`,
    );
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: unknown };
    throw new Error(formatDetail(data.detail) || `API request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: <T>(path: string) => request<T>("DELETE", path),
};

export const featureFlags = {
  USE_API_AUTH: true,
  USE_API_USERS: true,
  USE_API_TALENT: true,
  USE_API_EVENTS: true,
  USE_API_FORUM: true,
  USE_API_FUND: true,
  USE_API_MENTORSHIP: true,
  USE_API_COFUNDER: true,
  USE_API_MARKETPLACE: true,
  USE_API_MESSAGES: true,
  USE_API_NOTIFICATIONS: true,
  USE_API_ADMIN: true,
  USE_API_SEARCH: true,
};

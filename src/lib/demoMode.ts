import { hasPreviewAccess } from "@/lib/previewAccess";

/**
 * Global mock mode (opt-in via env). Off by default in production.
 * Secret preview link uses sessionStorage via previewAccess.ts instead.
 */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

const TOKEN_KEY = "access_token";

/** Per-tab session token (sessionStorage — not shared across browser tabs). */
export function getAuthToken(): string | null {
  const session = sessionStorage.getItem(TOKEN_KEY);
  if (session) return session;
  // One-time migration from legacy localStorage (was shared across tabs).
  const legacy = localStorage.getItem(TOKEN_KEY);
  if (legacy) {
    sessionStorage.setItem(TOKEN_KEY, legacy);
    localStorage.removeItem(TOKEN_KEY);
    return legacy;
  }
  return null;
}

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken());
}

export function clearAuthToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function setAuthToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
  localStorage.removeItem(TOKEN_KEY);
}

/** Unauthenticated mock app access */
export function canAccessAppWithoutLogin(): boolean {
  return isDemoMode || hasPreviewAccess();
}

/** Role preview in avatar menu — preview session only, not API session */
export function canPreviewRoles(isApiSession: boolean): boolean {
  return hasPreviewAccess() && !isApiSession;
}

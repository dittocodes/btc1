import { hasPreviewAccess } from "@/lib/previewAccess";

/**
 * Global mock mode (opt-in via env). Off by default in production.
 * Secret preview link uses sessionStorage via previewAccess.ts instead.
 */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

export function hasAuthToken(): boolean {
  return Boolean(localStorage.getItem("access_token"));
}

export function clearAuthToken(): void {
  localStorage.removeItem("access_token");
}

export function setAuthToken(token: string): void {
  localStorage.setItem("access_token", token);
}

/** Unauthenticated mock app access */
export function canAccessAppWithoutLogin(): boolean {
  return isDemoMode || hasPreviewAccess();
}

/** Role preview in avatar menu — preview session only, not API session */
export function canPreviewRoles(isApiSession: boolean): boolean {
  return hasPreviewAccess() && !isApiSession;
}

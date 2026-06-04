/**
 * Preview without sign-in is ON by default (mock users + role switch).
 * Set VITE_DEMO_MODE=false in .env.local to require login for /app.
 */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE !== "false";

export function hasAuthToken(): boolean {
  return Boolean(localStorage.getItem("access_token"));
}

export function clearAuthToken(): void {
  localStorage.removeItem("access_token");
}

export function setAuthToken(token: string): void {
  localStorage.setItem("access_token", token);
}

/** Role preview in avatar menu — available without sign-in when not on a real API session. */
export function canPreviewRoles(isApiSession: boolean): boolean {
  return isDemoMode && !isApiSession;
}

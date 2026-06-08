const PREVIEW_SESSION_KEY = "btc_preview_access";

export function getPreviewAccessKey(): string {
  return import.meta.env.VITE_PREVIEW_ACCESS_KEY ?? "";
}

export function grantPreviewAccess(key: string): boolean {
  const expected = getPreviewAccessKey();
  if (!expected || key !== expected) return false;
  sessionStorage.setItem(PREVIEW_SESSION_KEY, "1");
  return true;
}

export function hasPreviewAccess(): boolean {
  return sessionStorage.getItem(PREVIEW_SESSION_KEY) === "1";
}

export function clearPreviewAccess(): void {
  sessionStorage.removeItem(PREVIEW_SESSION_KEY);
}

/** Mock app without sign-in: explicit demo mode OR secret preview session */
export function canUsePreviewSession(): boolean {
  return hasPreviewAccess();
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { User, currentUserId, getUser, users, Role } from "@/mocks/users";
import { authApi } from "@/api/auth";
import {
  canAccessAppWithoutLogin,
  clearAuthToken,
  hasAuthToken,
  isDemoMode,
  setAuthToken,
} from "@/lib/demoMode";
import { clearPreviewAccess, hasPreviewAccess } from "@/lib/previewAccess";
import { normalizeUserPayload } from "@/lib/userUtils";

function initialUserId(): string {
  if (canAccessAppWithoutLogin() || !hasAuthToken()) return currentUserId;
  return "";
}

type AuthContextValue = {
  user: User;
  loading: boolean;
  isApiSession: boolean;
  isAuthenticated: boolean;
  setUserById: (id: string) => void;
  switchRole: (role: Role) => void;
  updateProfile: (patch: Partial<User>) => void;
  refreshFromApi: () => Promise<void>;
  signIn: (token: string, userPayload: Record<string, unknown>) => void;
  signOut: () => Promise<void>;
  enterPreviewMode: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function payloadToUser(data: Record<string, unknown>, fallback: User): User {
  return normalizeUserPayload(data, fallback);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState(initialUserId);
  const [profilePatch, setProfilePatch] = useState<Partial<User>>({});
  const [apiUser, setApiUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!canAccessAppWithoutLogin() && hasAuthToken());
  const [isApiSession, setIsApiSession] = useState(false);

  const refreshFromApi = useCallback(async () => {
    if (canAccessAppWithoutLogin() || !hasAuthToken()) {
      setApiUser(null);
      setIsApiSession(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.me();
      const merged = payloadToUser(data as Record<string, unknown>, getUser(currentUserId));
      setApiUser(merged);
      setUserId(merged.id);
      setProfilePatch({});
      setIsApiSession(true);
    } catch {
      clearAuthToken();
      setApiUser(null);
      setIsApiSession(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFromApi();
  }, [refreshFromApi]);

  useEffect(() => {
    if (canAccessAppWithoutLogin() || !hasAuthToken()) return;
    const refreshIntervalMs = 45 * 60 * 1000;
    const id = window.setInterval(async () => {
      try {
        const data = await authApi.refresh();
        if (data?.access_token) setAuthToken(data.access_token);
      } catch {
        clearAuthToken();
        setApiUser(null);
        setIsApiSession(false);
      }
    }, refreshIntervalMs);
    return () => window.clearInterval(id);
  }, [isApiSession]);

  const signIn = useCallback((token: string, userPayload: Record<string, unknown>) => {
    setAuthToken(token);
    const merged = payloadToUser(userPayload, getUser(currentUserId));
    setApiUser(merged);
    setUserId(merged.id);
    setProfilePatch({});
    setIsApiSession(true);
  }, []);

  const enterPreviewMode = useCallback(() => {
    clearAuthToken();
    setApiUser(null);
    setIsApiSession(false);
    setProfilePatch({});
    setUserId(currentUserId);
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (hasAuthToken()) await authApi.logout();
    } catch {
      /* ignore */
    }
    clearAuthToken();
    setApiUser(null);
    setIsApiSession(false);
    setProfilePatch({});
    if (hasPreviewAccess()) clearPreviewAccess();
    setUserId(isDemoMode ? currentUserId : "");
  }, []);

  const switchRole = (role: Role) => {
    if (isApiSession) return;
    const candidate = users.find((u) => u.role === role);
    if (candidate) {
      setUserId(candidate.id);
      setProfilePatch({});
    }
  };

  const updateProfile = (patch: Partial<User>) => {
    setProfilePatch((prev) => ({ ...prev, ...patch }));
    if (apiUser) setApiUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const baseUser = apiUser ?? (userId ? getUser(userId) : getUser(currentUserId));
  const user = useMemo(
    () => normalizeUserPayload({ ...baseUser, ...profilePatch } as Record<string, unknown>, getUser(currentUserId)),
    [baseUser, profilePatch],
  );

  const isAuthenticated =
    canAccessAppWithoutLogin() || Boolean(apiUser) || (hasAuthToken() && !loading);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isApiSession,
        isAuthenticated,
        setUserById: setUserId,
        switchRole,
        updateProfile,
        refreshFromApi,
        signIn,
        signOut,
        enterPreviewMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

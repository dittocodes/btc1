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
  return {
    ...fallback,
    id: String(data.id ?? fallback.id),
    slug: String(data.slug ?? fallback.slug),
    name: String(data.name ?? fallback.name),
    role: (data.role as Role) ?? fallback.role,
    title: String(data.title ?? fallback.title),
    company: data.company ? String(data.company) : fallback.company,
    avatarUrl: String(data.avatarUrl ?? fallback.avatarUrl),
    coverGradient: String(data.coverGradient ?? fallback.coverGradient),
    bio: String(data.bio ?? fallback.bio),
    location: String(data.location ?? fallback.location),
    reputation: Number(data.reputation ?? fallback.reputation),
    verified: Boolean(data.verified ?? fallback.verified),
    openTo: Array.isArray(data.openTo) ? (data.openTo as string[]) : fallback.openTo,
    skills: Array.isArray(data.skills) ? (data.skills as User["skills"]) : fallback.skills,
    links: (data.links as User["links"]) ?? fallback.links,
    stats: (data.stats as User["stats"]) ?? fallback.stats,
    github: data.github as User["github"],
    projects: data.projects as User["projects"],
    endorsements: data.endorsements as User["endorsements"],
  };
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
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "access_token") return;
      if (e.newValue) void refreshFromApi();
      else {
        setApiUser(null);
        setIsApiSession(false);
        setProfilePatch({});
        setUserId(canAccessAppWithoutLogin() ? currentUserId : "");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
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
  const user = useMemo(() => ({ ...baseUser, ...profilePatch }), [baseUser, profilePatch]);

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

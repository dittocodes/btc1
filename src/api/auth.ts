import { api } from "./client";

export type TokenResponse = { access_token: string; user: Record<string, unknown> };

export const authApi = {
  login: (email: string, password: string) => api.post<TokenResponse>("/api/auth/login", { email, password }),
  sendLoginOtp: (email: string) =>
    api.post<{ ok?: boolean; message?: string; dev_code?: string | null }>("/api/auth/send-login-otp", { email }),
  verifyLoginOtp: (email: string, code: string) =>
    api.post<TokenResponse>("/api/auth/verify-login-otp", { email, code }),
  register: (payload: { email: string; password: string; name: string; role?: string }) =>
    api.post<TokenResponse>("/api/auth/register", payload),
  me: () => api.get<Record<string, unknown>>("/api/auth/me"),
  refresh: () => api.post<{ access_token: string }>("/api/auth/refresh"),
  logout: () => api.post<void>("/api/auth/logout"),
  setPassword: (token: string, password: string) =>
    api.post<TokenResponse>("/api/auth/set-password", { token, password }),
};

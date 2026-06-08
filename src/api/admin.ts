import { api, featureFlags } from "./client";
import { hasAuthToken } from "@/lib/demoMode";

export type ApprovalKind = "member" | "event" | "listing" | "startup" | "report" | "contact";

export type ContactSubmission = {
  type?: string;
  name?: string;
  email?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  notes?: string;
  guests?: string;
  role?: string;
  subject?: string;
  message?: string;
};

export type ApprovalApplication = {
  name?: string;
  email?: string;
  role?: string;
  location?: string;
  bio?: string;
  profDetail?: string;
  interests?: string[];
  linkedin?: boolean;
  github?: boolean;
};

export type Approval = {
  id: string;
  kind: ApprovalKind;
  title: string;
  submittedBy: string;
  submittedAt: string;
  preview: string;
  flagged?: string | null;
  status?: string;
  email?: string | null;
  applicant?: { name: string; email?: string };
  application?: ApprovalApplication;
  contact?: ContactSubmission;
};

export type AdminStats = {
  members: number;
  pending: number;
  active: number;
  revenue: number;
};

export type AdminMember = {
  id: string;
  slug: string;
  name: string;
  email: string;
  role: string;
  status: string;
  awaitingFirstLogin?: boolean;
  reputation: number;
  avatarUrl: string;
  createdAt: string | null;
};

export type AwaitingActivationApproval = Approval & {
  provisionedUserId?: string;
  memberEmail?: string;
  awaitingFirstLogin?: boolean;
};

export type AdminMembersResponse = {
  items: AdminMember[];
  total: number;
  page: number;
  limit: number;
};

export type ModerationReport = {
  id: string;
  preview: string;
  reason: string;
  author: string;
  count: number;
  status: string;
  targetUserId?: string;
};

export type PlatformSettings = {
  platformName: string;
  contactEmail: string;
  featureFlags: Record<string, boolean>;
  emailWelcomeTemplate: string;
};

export type AdminActivity = {
  id: string;
  type: string;
  title: string;
  status: string;
  at: string | null;
};

export const adminApi = {
  get enabled() {
    return featureFlags.USE_API_ADMIN && hasAuthToken();
  },

  stats: () => api.get<AdminStats>("/api/admin/stats"),

  listApprovals: () => api.get<Approval[]>("/api/admin/approvals"),

  listAwaitingActivation: () =>
    api.get<AwaitingActivationApproval[]>("/api/admin/approvals/awaiting-activation"),

  approve: (id: string) => api.post<void>(`/api/admin/approvals/${id}/approve`),

  reject: (id: string, reason?: string) =>
    api.post<void>(`/api/admin/approvals/${id}/reject`, reason ? { reason } : undefined),

  resendApprovalInvite: (id: string) =>
    api.post<{ ok: boolean; message: string }>(`/api/admin/approvals/${id}/resend-invite`),

  resendMemberInvite: (userId: string) =>
    api.post<{ ok: boolean; message: string }>(`/api/admin/members/${userId}/resend-invite`),

  listMembers: (params: { q?: string; status?: string; page?: number; limit?: number } = {}) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.status) search.set("status", params.status);
    if (params.page != null) search.set("page", String(params.page));
    if (params.limit != null) search.set("limit", String(params.limit));
    const qs = search.toString();
    return api.get<AdminMembersResponse>(`/api/admin/members${qs ? `?${qs}` : ""}`);
  },

  updateMember: (id: string, patch: { role?: string; status?: string }) =>
    api.patch<AdminMember>(`/api/admin/members/${id}`, patch),

  listReports: () => api.get<ModerationReport[]>("/api/admin/reports"),

  resolveReport: (id: string, action: "keep" | "remove" | "ban", note?: string) =>
    api.post<{ ok: boolean }>(`/api/admin/reports/${id}/resolve`, { action, note }),

  getSettings: () => api.get<PlatformSettings>("/api/admin/settings"),

  updateSettings: (patch: Partial<PlatformSettings>) =>
    api.patch<PlatformSettings>("/api/admin/settings", patch),

  listActivity: (limit = 20) => api.get<AdminActivity[]>(`/api/admin/activity?limit=${limit}`),
};

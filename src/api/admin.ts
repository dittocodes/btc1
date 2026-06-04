import { api, featureFlags } from "./client";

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

export const adminApi = {
  enabled: featureFlags.USE_API_ADMIN,

  stats: () => api.get<AdminStats>("/api/admin/stats"),

  listApprovals: () => api.get<Approval[]>("/api/admin/approvals"),

  approve: (id: string) => api.post<void>(`/api/admin/approvals/${id}/approve`),

  reject: (id: string, reason?: string) =>
    api.post<void>(`/api/admin/approvals/${id}/reject`, reason ? { reason } : undefined),
};

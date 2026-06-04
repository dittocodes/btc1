import { api } from "@/api/client";

export type ContactPayload = {
  type: "booking" | "message";
  name: string;
  email: string;
  scheduled_date?: string;
  scheduled_time?: string;
  notes?: string;
  guests?: string;
  role?: string;
  subject?: string;
  message?: string;
};

export function submitContact(body: ContactPayload) {
  return api.post<{ success: boolean; message: string }>("/api/community/contact", body);
}

export const communityApi = {
  join: (body: { why: string; referrer?: string }) =>
    api.post<{ application_id: string; status: string }>("/api/community/join", body),
};

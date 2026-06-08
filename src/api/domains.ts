import { api } from "./client";

export const talentApi = {
  list: () => api.get<unknown[]>("/api/talent"),
  create: (body: { external_id: string; payload: unknown; title?: string }) => api.post<unknown>("/api/talent", body),
  get: (id: string) => api.get<unknown>(`/api/talent/${id}`),
  patch: (id: string, payload: unknown) => api.patch<unknown>(`/api/talent/${id}`, payload),
  apply: (listingId: string, message: string) =>
    api.post<unknown>("/api/talent/applications", { listing_id: listingId, message }),
  applyFull: (listingId: string, body: Record<string, unknown>) =>
    api.post<unknown>(`/api/talent/${listingId}/apply`, body),
  myApplications: () => api.get<unknown[]>("/api/talent/applications/mine"),
  updateStage: (appId: string, stage: string) =>
    api.patch<unknown>(`/api/talent/applications/${appId}/stage`, { stage }),
  withdraw: (appId: string) => api.del<void>(`/api/talent/applications/${appId}`),
  saveListing: (id: string) => api.post<unknown>(`/api/talent/${id}/save`),
  unsaveListing: (id: string) => api.del<void>(`/api/talent/${id}/save`),
};

export const eventsApi = {
  list: () => api.get<unknown[]>("/api/events"),
  get: (slug: string) => api.get<unknown>(`/api/events/${slug}`),
  create: (body: { external_id: string; payload: unknown; title?: string }) => api.post<unknown>("/api/events", body),
  rsvp: (id: string) => api.post<unknown>(`/api/events/${id}/rsvp`),
  cancelRsvp: (id: string) => api.del<void>(`/api/events/${id}/rsvp`),
};

export const forumApi = {
  channels: () => api.get<unknown[]>("/api/forum/channels"),
  threads: () => api.get<unknown[]>("/api/forum/threads"),
  reply: (threadId: string, body: unknown) => api.post<unknown>(`/api/forum/threads/${threadId}/reply`, body),
  vote: (body: unknown) => api.post<unknown>("/api/forum/vote", body),
};

export const messagesApi = {
  conversations: () => api.get<unknown[]>("/api/messages/conversations"),
  thread: (convId: string) => api.get<unknown[]>(`/api/messages/${convId}`),
  send: (convId: string, payload: unknown) => api.post<unknown>(`/api/messages/${convId}`, payload),
};

export const notificationsApi = {
  list: () => api.get<unknown[]>("/api/notifications"),
  markRead: (id: string) => api.patch<void>(`/api/notifications/${id}/read`),
  markAllRead: () => api.patch<void>("/api/notifications/read-all"),
};

export const mentorsApi = {
  list: () => api.get<unknown[]>("/api/mentors"),
  book: (mentorUserId: string, body: unknown) => api.post<unknown>(`/api/mentors/${mentorUserId}/book`, body),
  getMyAvailability: () => api.get<unknown>("/api/mentors/me/availability"),
  saveMyAvailability: (body: unknown) => api.put<unknown>("/api/mentors/me/availability", body),
  getAvailability: (mentorUserId: string) => api.get<unknown>(`/api/mentors/${mentorUserId}/availability`),
  getAvailableSlots: (mentorUserId: string, date: string) =>
    api.get<unknown>(`/api/mentors/${mentorUserId}/available-slots?date=${encodeURIComponent(date)}`),
};

export const paymentsApi = {
  checkout: (body: { amount_inr: number; description: string; mentor_id?: string }) =>
    api.post<{ ok: boolean; payment_id: string }>("/api/payments/checkout", body),
};

export const cofounderApi = {
  list: () => api.get<unknown[]>("/api/cofounder/matches"),
  skip: (id: string) => api.post<void>(`/api/cofounder/matches/${id}/skip`),
  match: (id: string) => api.post<void>(`/api/cofounder/matches/${id}/match`),
};

export const fundApi = {
  panels: () => api.get<unknown[]>("/api/fund/panels"),
  nda: (id: string) => api.post<unknown>(`/api/fund/panels/${id}/nda`),
  deck: (id: string) => api.get<unknown>(`/api/fund/panels/${id}/deck`),
};

export const marketplaceApi = {
  list: () => api.get<unknown[]>("/api/marketplace"),
  purchase: (id: string) => api.post<unknown>(`/api/marketplace/${id}/purchase`),
};

export const searchApi = {
  search: (q: string) => api.get<Record<string, unknown[]>>(`/api/search?q=${encodeURIComponent(q)}`),
};

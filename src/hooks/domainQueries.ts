import { useQuery } from "@tanstack/react-query";
import {
  eventsApi,
  talentApi,
  forumApi,
  messagesApi,
  notificationsApi,
  mentorsApi,
  cofounderApi,
  fundApi,
  marketplaceApi,
  searchApi,
} from "@/api/domains";
import { featureFlags } from "@/api/client";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { events as mockEvents, Event } from "@/mocks/events";
import { listings as mockListings, Listing } from "@/mocks/jobs";
import { channels as mockChannels, threads as mockThreads } from "@/mocks/forum";
import { conversations as mockConversations } from "@/mocks/messages";
import { notifications as mockNotifications, Notification } from "@/mocks/notifications";
import { mentors as mockMentors } from "@/mocks/mentors";
import { cofounderMatches as mockMatches } from "@/mocks/cofounders";
import { startups as mockPanels } from "@/mocks/fund";
import { products as mockProducts } from "@/mocks/marketplace";

function useApiEnabled(flag: boolean) {
  return flag && hasAuthToken() && !isDemoMode;
}

export function useEventsList() {
  const enabled = useApiEnabled(featureFlags.USE_API_EVENTS);
  const q = useQuery({ queryKey: ["events"], queryFn: () => eventsApi.list() as Promise<Event[]>, enabled });
  return { events: enabled && q.data?.length ? q.data : mockEvents, isLoading: enabled && q.isLoading, refetch: q.refetch };
}

export function useEvent(slug: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_EVENTS);
  const q = useQuery({
    queryKey: ["event", slug],
    queryFn: () => eventsApi.get(slug) as Promise<Event>,
    enabled: enabled && Boolean(slug),
  });
  const fallback = mockEvents.find((e) => e.slug === slug) ?? mockEvents[0];
  return { event: enabled && q.data ? q.data : fallback, isLoading: enabled && q.isLoading };
}

const LISTING_TYPES = new Set<Listing["type"]>(["job", "internship", "collab", "freelance"]);

function normalizeListing(raw: Partial<Listing> & { id: string }): Listing {
  const type = LISTING_TYPES.has(raw.type as Listing["type"]) ? (raw.type as Listing["type"]) : "job";
  return {
    id: raw.id,
    type,
    title: raw.title ?? "Untitled role",
    company: raw.company ?? "Company",
    posterId: raw.posterId ?? "",
    logo: raw.logo ?? "💼",
    location: raw.location ?? "Bengaluru",
    remote: raw.remote ?? false,
    comp: raw.comp ?? "—",
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    desc: raw.desc ?? "",
    postedAt: raw.postedAt ?? "recently",
    applicants: raw.applicants ?? 0,
    matchScore: raw.matchScore ?? 0,
    equity: raw.equity,
  };
}

export function useTalentList() {
  const enabled = useApiEnabled(featureFlags.USE_API_TALENT);
  const q = useQuery({
    queryKey: ["talent"],
    queryFn: async () => {
      const rows = (await talentApi.list()) as Array<Partial<Listing> & { id: string }>;
      return rows.map(normalizeListing);
    },
    enabled,
  });
  return { listings: enabled && q.data?.length ? q.data : mockListings, isLoading: enabled && q.isLoading };
}

export function useForumData() {
  const enabled = useApiEnabled(featureFlags.USE_API_FORUM);
  const channelsQ = useQuery({ queryKey: ["forum-channels"], queryFn: forumApi.channels, enabled });
  const threadsQ = useQuery({ queryKey: ["forum-threads"], queryFn: forumApi.threads, enabled });
  return {
    channels: enabled && channelsQ.data?.length ? channelsQ.data : mockChannels,
    threads: enabled && threadsQ.data?.length ? threadsQ.data : mockThreads,
    isLoading: enabled && (channelsQ.isLoading || threadsQ.isLoading),
  };
}

export function useConversations() {
  const enabled = useApiEnabled(featureFlags.USE_API_MESSAGES);
  const q = useQuery({ queryKey: ["conversations"], queryFn: messagesApi.conversations, enabled });
  return {
    conversations: enabled && q.data?.length ? q.data : mockConversations,
    isLoading: enabled && q.isLoading,
  };
}

export function useMessageThread(convId: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_MESSAGES);
  const q = useQuery({
    queryKey: ["messages", convId],
    queryFn: () => messagesApi.thread(convId),
    enabled: enabled && Boolean(convId),
  });
  const conv = mockConversations.find((c) => c.id === convId);
  const fallback = conv?.messages ?? [];
  return { messages: enabled && q.data ? q.data : fallback, isLoading: enabled && q.isLoading };
}

export function useNotificationsList() {
  const enabled = useApiEnabled(featureFlags.USE_API_NOTIFICATIONS);
  const q = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.list() as Promise<Notification[]>,
    enabled,
  });
  return {
    notifications: enabled && q.data?.length ? q.data : mockNotifications,
    isLoading: enabled && q.isLoading,
    refetch: q.refetch,
  };
}

export function useMentorsList() {
  const enabled = useApiEnabled(featureFlags.USE_API_MENTORSHIP);
  const q = useQuery({ queryKey: ["mentors"], queryFn: mentorsApi.list, enabled });
  return { mentors: enabled && q.data?.length ? q.data : mockMentors, isLoading: enabled && q.isLoading, refetch: q.refetch };
}

export function useMentorAvailableSlots(mentorUserId: string, dateIso: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_MENTORSHIP) && Boolean(mentorUserId && dateIso);
  const q = useQuery({
    queryKey: ["mentor-slots", mentorUserId, dateIso],
    queryFn: () => mentorsApi.getAvailableSlots(mentorUserId, dateIso),
    enabled,
  });
  return { data: q.data as { slots?: { label: string; start: string }[] } | undefined, isLoading: enabled && q.isLoading };
}

export function useCofounderMatches() {
  const enabled = useApiEnabled(featureFlags.USE_API_COFUNDER);
  const q = useQuery({ queryKey: ["cofounder"], queryFn: cofounderApi.list, enabled });
  return { matches: enabled && q.data?.length ? q.data : mockMatches, isLoading: enabled && q.isLoading };
}

export function useFundPanels() {
  const enabled = useApiEnabled(featureFlags.USE_API_FUND);
  const q = useQuery({ queryKey: ["fund-panels"], queryFn: fundApi.panels, enabled });
  return { panels: enabled && q.data?.length ? q.data : mockPanels, isLoading: enabled && q.isLoading };
}

export function useMarketplaceProducts() {
  const enabled = useApiEnabled(featureFlags.USE_API_MARKETPLACE);
  const q = useQuery({ queryKey: ["marketplace"], queryFn: marketplaceApi.list, enabled });
  return { products: enabled && q.data?.length ? q.data : mockProducts, isLoading: enabled && q.isLoading };
}

export function useForumThread(threadId: string) {
  const { channels, threads } = useForumData();
  const thread = threads.find((t: { id: string }) => t.id === threadId);
  const channel = channels.find((c: { id: string }) => c.id === thread?.channelId);
  return { thread, channel, channels, threads };
}

export function useMeStats() {
  const enabled = useApiEnabled(featureFlags.USE_API_USERS);
  const q = useQuery({
    queryKey: ["me-stats"],
    queryFn: async () => {
      const { usersApi } = await import("@/api/users");
      return usersApi.getStats();
    },
    enabled,
  });
  return { stats: q.data, isLoading: q.isLoading };
}

export function useGlobalSearch(q: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_SEARCH) && q.length >= 2;
  const query = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchApi.search(q),
    enabled,
  });
  return { results: query.data, isLoading: query.isFetching };
}

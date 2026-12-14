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
import {
  compact,
  mergeById,
  mergeByKey,
  normalizeChannel,
  normalizeCofounderMatch,
  normalizeConversation,
  normalizeEvent,
  normalizeListing,
  normalizeMarketplaceProduct,
  normalizeMentor,
  normalizeNotification,
  normalizeStartup,
  normalizeThread,
} from "@/lib/normalize/domains";
import { events as mockEvents, Event } from "@/mocks/events";
import { listings as mockListings, Listing } from "@/mocks/jobs";
import { channels as mockChannels, threads as mockThreads } from "@/mocks/forum";
import { conversations as mockConversations } from "@/mocks/messages";
import { notifications as mockNotifications } from "@/mocks/notifications";
import { mentors as mockMentors } from "@/mocks/mentors";
import { cofounderMatches as mockMatches } from "@/mocks/cofounders";
import { startups as mockPanels } from "@/mocks/fund";
import { products as mockProducts } from "@/mocks/marketplace";

function useApiEnabled(flag: boolean) {
  return flag && hasAuthToken() && !isDemoMode;
}

function mergeApiWithMocks<T extends { id: string }>(api: T[], mocks: T[]): T[] {
  if (api.length === 0) return mocks;
  return mergeById(api, mocks);
}

async function fetchEventBySlug(slug: string): Promise<Event> {
  const fallback = mockEvents.find((e) => e.slug === slug) ?? mockEvents[0];
  try {
    const raw = await eventsApi.get(slug);
    return normalizeEvent(raw, fallback) ?? fallback;
  } catch {
    const list = (await eventsApi.list()) as unknown[];
    const rows = Array.isArray(list) ? list : [];
    const match = rows.find(
      (row) =>
        row &&
        typeof row === "object" &&
        ((row as { slug?: string }).slug === slug || (row as { id?: string }).id === slug),
    );
    return normalizeEvent(match, fallback) ?? fallback;
  }
}

export function useEventsList() {
  const enabled = useApiEnabled(featureFlags.USE_API_EVENTS);
  const q = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const raw = (await eventsApi.list()) as unknown[];
      const rows = Array.isArray(raw) ? raw : [];
      return compact(rows.map((row, i) => normalizeEvent(row, mockEvents[i % mockEvents.length])));
    },
    enabled,
  });
  const events =
    enabled && Array.isArray(q.data)
      ? mergeApiWithMocks(q.data, mockEvents)
      : mockEvents;
  return { events, isLoading: enabled && q.isLoading, refetch: q.refetch };
}

export function useEvent(slug: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_EVENTS);
  const fallback = mockEvents.find((e) => e.slug === slug) ?? mockEvents[0];
  const q = useQuery({
    queryKey: ["event", slug],
    queryFn: () => fetchEventBySlug(slug),
    enabled: enabled && Boolean(slug),
  });
  return { event: enabled && q.data ? q.data : fallback, isLoading: enabled && q.isLoading };
}

export function useTalentList() {
  const enabled = useApiEnabled(featureFlags.USE_API_TALENT);
  const q = useQuery({
    queryKey: ["talent"],
    queryFn: async () => {
      const rows = (await talentApi.list()) as unknown[];
      return compact(
        (Array.isArray(rows) ? rows : []).map((row, i) =>
          normalizeListing(row, mockListings[i % mockListings.length]),
        ),
      );
    },
    enabled,
  });
  const listings =
    enabled && Array.isArray(q.data)
      ? mergeApiWithMocks(q.data, mockListings)
      : mockListings;
  return { listings, isLoading: enabled && q.isLoading };
}

export function useForumData() {
  const enabled = useApiEnabled(featureFlags.USE_API_FORUM);
  const channelsQ = useQuery({
    queryKey: ["forum-channels"],
    queryFn: async () => {
      const raw = await forumApi.channels();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(rows.map((row, i) => normalizeChannel(row, mockChannels[i % mockChannels.length])));
    },
    enabled,
  });
  const threadsQ = useQuery({
    queryKey: ["forum-threads"],
    queryFn: async () => {
      const raw = await forumApi.threads();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(rows.map((row, i) => normalizeThread(row, mockThreads[i % mockThreads.length])));
    },
    enabled,
  });
  const channels =
    enabled && Array.isArray(channelsQ.data)
      ? mergeApiWithMocks(channelsQ.data, mockChannels)
      : mockChannels;
  const threads =
    enabled && Array.isArray(threadsQ.data)
      ? mergeApiWithMocks(threadsQ.data, mockThreads)
      : mockThreads;
  return {
    channels,
    threads,
    isLoading: enabled && (channelsQ.isLoading || threadsQ.isLoading),
  };
}

export function useConversations() {
  const enabled = useApiEnabled(featureFlags.USE_API_MESSAGES);
  const q = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      const raw = await messagesApi.conversations();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(
        rows.map((row, i) => normalizeConversation(row, mockConversations[i % mockConversations.length])),
      );
    },
    enabled,
  });
  const conversations =
    enabled && Array.isArray(q.data)
      ? mergeApiWithMocks(q.data, mockConversations)
      : mockConversations;
  return { conversations, isLoading: enabled && q.isLoading };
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
    queryFn: async () => {
      const raw = await notificationsApi.list();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(
        rows.map((row, i) => normalizeNotification(row, mockNotifications[i % mockNotifications.length])),
      );
    },
    enabled,
  });
  const notifications =
    enabled && Array.isArray(q.data)
      ? mergeApiWithMocks(q.data, mockNotifications)
      : mockNotifications;
  return {
    notifications,
    isLoading: enabled && q.isLoading,
    refetch: q.refetch,
  };
}

export function useMentorsList() {
  const enabled = useApiEnabled(featureFlags.USE_API_MENTORSHIP);
  const q = useQuery({
    queryKey: ["mentors"],
    queryFn: async () => {
      const raw = await mentorsApi.list();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(
        rows.map((row, i) => normalizeMentor(row, mockMentors[i % mockMentors.length])),
      );
    },
    enabled,
  });
  const mentors =
    enabled && Array.isArray(q.data)
      ? mergeByKey(q.data, mockMentors, "userId")
      : mockMentors;
  return { mentors, isLoading: enabled && q.isLoading, refetch: q.refetch };
}

export function useMentorAvailableSlots(mentorUserId: string, dateIso: string) {
  const enabled = useApiEnabled(featureFlags.USE_API_MENTORSHIP) && Boolean(mentorUserId && dateIso);
  const q = useQuery({
    queryKey: ["mentor-slots", mentorUserId, dateIso],
    queryFn: () => mentorsApi.getAvailableSlots(mentorUserId, dateIso),
    enabled,
  });
  return {
    data: q.data as { slots?: { label: string; start: string }[] } | undefined,
    isLoading: enabled && q.isLoading,
  };
}

export function useCofounderMatches() {
  const enabled = useApiEnabled(featureFlags.USE_API_COFUNDER);
  const q = useQuery({
    queryKey: ["cofounder"],
    queryFn: async () => {
      const raw = await cofounderApi.list();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(
        rows.map((row, i) => normalizeCofounderMatch(row, mockMatches[i % mockMatches.length])),
      );
    },
    enabled,
  });
  const matches =
    enabled && Array.isArray(q.data) && q.data.length > 0
      ? mergeApiWithMocks(
          q.data.map((m) => ({ ...m, id: m.id ?? m.userId })),
          mockMatches.map((m) => ({ ...m, id: m.id ?? m.userId })),
        )
      : mockMatches;
  return { matches, isLoading: enabled && q.isLoading };
}

export function useFundPanels() {
  const enabled = useApiEnabled(featureFlags.USE_API_FUND);
  const q = useQuery({
    queryKey: ["fund-panels"],
    queryFn: async () => {
      const rows = (await fundApi.panels()) as unknown[];
      return compact(
        (Array.isArray(rows) ? rows : []).map((row, i) =>
          normalizeStartup(row, mockPanels[i % mockPanels.length]),
        ),
      );
    },
    enabled,
  });
  const panels =
    enabled && Array.isArray(q.data) && q.data.length > 0
      ? mergeApiWithMocks(q.data, mockPanels)
      : mockPanels;
  return { panels, isLoading: enabled && q.isLoading };
}

export function useMarketplaceProducts() {
  const enabled = useApiEnabled(featureFlags.USE_API_MARKETPLACE);
  const q = useQuery({
    queryKey: ["marketplace"],
    queryFn: async () => {
      const raw = await marketplaceApi.list();
      const rows = Array.isArray(raw) ? raw : [];
      return compact(
        rows.map((row, i) =>
          normalizeMarketplaceProduct(row, mockProducts[i % mockProducts.length]),
        ),
      );
    },
    enabled,
  });
  const products =
    enabled && Array.isArray(q.data) && q.data.length > 0
      ? mergeApiWithMocks(q.data, mockProducts)
      : mockProducts;
  return { products, isLoading: enabled && q.isLoading };
}

export function useForumThread(threadId: string) {
  const { channels, threads } = useForumData();
  const thread = threads.find((t) => t.id === threadId);
  const channel = channels.find((c) => c.id === thread?.channelId);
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

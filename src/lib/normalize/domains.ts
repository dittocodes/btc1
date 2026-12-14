import { slugify } from "@/lib/apiCreate";
import type { Event, EventCategory } from "@/mocks/events";
import type { Listing, ListingType } from "@/mocks/jobs";
import type { Channel, Thread } from "@/mocks/forum";
import type { Conversation, Message } from "@/mocks/messages";
import type { Notification } from "@/mocks/notifications";
import type { Mentor } from "@/mocks/mentors";
import type { CofounderMatch } from "@/mocks/cofounders";
import type { Startup } from "@/mocks/fund";
import type { ListingType as MarketListingType, MarketCategory, MarketplaceProduct } from "@/mocks/marketplace";

export function compact<T>(items: (T | null | undefined)[]): T[] {
  return items.filter((x): x is T => x != null);
}

export function mergeById<T extends { id: string }>(apiItems: T[], mockItems: T[]): T[] {
  const map = new Map<string, T>();
  for (const m of mockItems) map.set(m.id, m);
  for (const a of apiItems) map.set(a.id, a);
  return [...map.values()];
}

export function mergeByKey<T>(apiItems: T[], mockItems: T[], key: keyof T & string): T[] {
  const map = new Map<string, T>();
  for (const m of mockItems) map.set(String(m[key]), m);
  for (const a of apiItems) map.set(String(a[key]), a);
  return [...map.values()];
}

const EVENT_CATEGORIES = new Set<EventCategory>([
  "Demo Day",
  "Workshop",
  "Meetup",
  "Hackathon",
  "Panel",
  "Office Hours",
]);

export function normalizeEvent(
  raw: unknown,
  seed?: Event,
): Event | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Event> & Record<string, unknown>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  const title = String(r.title ?? base?.title ?? "Untitled event");
  const slug = String(r.slug ?? (slugify(title) || id));
  if (!slug) return null;

  const category = EVENT_CATEGORIES.has(r.category as EventCategory)
    ? (r.category as EventCategory)
    : base?.category ?? "Meetup";

  return {
    id: id || slug,
    slug,
    title,
    category,
    hostId: String(r.hostId ?? base?.hostId ?? "u1"),
    date: String(r.date ?? base?.date ?? new Date().toISOString()),
    duration: String(r.duration ?? base?.duration ?? "1 hour"),
    location: String(r.location ?? base?.location ?? "Bengaluru"),
    online: Boolean(r.online ?? base?.online ?? false),
    cover: String(r.cover ?? base?.cover ?? "var(--gradient-demo)"),
    emoji: String(r.emoji ?? base?.emoji ?? "📅"),
    desc: String(r.desc ?? r.description ?? base?.desc ?? ""),
    rsvpCount: Number(r.rsvpCount ?? base?.rsvpCount ?? 0),
    capacity: Number(r.capacity ?? base?.capacity ?? 100),
    price: Number(r.price ?? base?.price ?? 0),
    featured: typeof r.featured === "boolean" ? r.featured : base?.featured,
    agenda: Array.isArray(r.agenda) ? (r.agenda as Event["agenda"]) : base?.agenda,
    speakers: Array.isArray(r.speakers) ? r.speakers.map(String) : base?.speakers,
  };
}

const LISTING_TYPES = new Set<ListingType>(["job", "internship", "collab", "freelance"]);

export function normalizeListing(raw: unknown, seed?: Listing): Listing | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Listing> & Record<string, unknown>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  const type = LISTING_TYPES.has(r.type as ListingType) ? (r.type as ListingType) : base?.type ?? "job";
  return {
    id,
    type,
    title: String(r.title ?? base?.title ?? "Untitled role"),
    company: String(r.company ?? base?.company ?? "Company"),
    posterId: String(r.posterId ?? base?.posterId ?? "u1"),
    logo: String(r.logo ?? base?.logo ?? "💼"),
    location: String(r.location ?? base?.location ?? "Bengaluru"),
    remote: Boolean(r.remote ?? base?.remote ?? false),
    comp: String(r.comp ?? base?.comp ?? "—"),
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : base?.tags ?? [],
    desc: String(r.desc ?? base?.desc ?? ""),
    postedAt: String(r.postedAt ?? base?.postedAt ?? "recently"),
    applicants: Number(r.applicants ?? base?.applicants ?? 0),
    matchScore: Number(r.matchScore ?? base?.matchScore ?? 0),
    equity: typeof r.equity === "string" ? r.equity : base?.equity,
  };
}

export function normalizeChannel(raw: unknown, seed?: Channel): Channel | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Channel>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  return {
    id,
    name: String(r.name ?? base?.name ?? "general"),
    emoji: String(r.emoji ?? base?.emoji ?? "💬"),
    members: Number(r.members ?? base?.members ?? 0),
    unread: typeof r.unread === "number" ? r.unread : base?.unread,
    restrictTo: Array.isArray(r.restrictTo) ? r.restrictTo : base?.restrictTo,
  };
}

export function normalizeThread(raw: unknown, seed?: Thread): Thread | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Thread>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  return {
    id,
    channelId: String(r.channelId ?? base?.channelId ?? "c1"),
    authorId: String(r.authorId ?? base?.authorId ?? "u1"),
    title: String(r.title ?? base?.title ?? "Untitled thread"),
    body: String(r.body ?? base?.body ?? ""),
    upvotes: Number(r.upvotes ?? base?.upvotes ?? 0),
    downvotes: Number(r.downvotes ?? base?.downvotes ?? 0),
    replies: Number(r.replies ?? base?.replies ?? 0),
    postedAt: String(r.postedAt ?? base?.postedAt ?? "recently"),
    tags: Array.isArray(r.tags) ? r.tags : base?.tags ?? [],
    pinned: Boolean(r.pinned ?? base?.pinned),
    trending: Boolean(r.trending ?? base?.trending),
  };
}

export function normalizeConversation(raw: unknown, seed?: Conversation): Conversation | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Conversation> & { participants?: string[] };
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  const withId =
    r.withId ??
    (Array.isArray(r.participants) ? r.participants.find((p) => p !== "u1") : undefined) ??
    base?.withId ??
    "u2";
  const messages = Array.isArray(r.messages)
    ? (r.messages as Message[])
    : base?.messages ?? [];
  return {
    id,
    withId: String(withId),
    lastTime: String(r.lastTime ?? base?.lastTime ?? "recently"),
    unread: Number(r.unread ?? base?.unread ?? 0),
    preview: String(r.preview ?? base?.preview ?? ""),
    context: typeof r.context === "string" ? r.context : base?.context,
    messages,
  };
}

const NOTIF_TYPES = new Set<Notification["type"]>([
  "match",
  "message",
  "event",
  "application",
  "endorsement",
  "system",
]);

export function normalizeNotification(raw: unknown, seed?: Notification): Notification | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Notification>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  const type = NOTIF_TYPES.has(r.type as Notification["type"])
    ? (r.type as Notification["type"])
    : base?.type ?? "system";
  return {
    id,
    type,
    title: String(r.title ?? base?.title ?? "Notification"),
    body: String(r.body ?? base?.body ?? ""),
    time: String(r.time ?? base?.time ?? "recently"),
    unread: Boolean(r.unread ?? base?.unread ?? false),
    actorId: typeof r.actorId === "string" ? r.actorId : base?.actorId,
  };
}

export function normalizeMentor(raw: unknown, seed?: Mentor): Mentor | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Mentor> & { userId?: string };
  const base = seed;
  const userId = String(r.userId ?? base?.userId ?? "");
  if (!userId) return null;
  return {
    userId,
    expertise: Array.isArray(r.expertise) ? r.expertise : base?.expertise ?? [],
    pricePerHour: typeof r.pricePerHour === "number" ? r.pricePerHour : base?.pricePerHour ?? 0,
    rating: typeof r.rating === "number" ? r.rating : base?.rating ?? 0,
    sessions: typeof r.sessions === "number" ? r.sessions : base?.sessions ?? 0,
    bio: typeof r.bio === "string" ? r.bio : base?.bio ?? "",
    availability: Array.isArray(r.availability) ? r.availability : base?.availability ?? [],
    responseTime: typeof r.responseTime === "string" ? r.responseTime : base?.responseTime ?? "—",
  };
}

export function normalizeCofounderMatch(raw: unknown, seed?: CofounderMatch): CofounderMatch | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<CofounderMatch>;
  const base = seed;
  const userId = String(r.userId ?? base?.userId ?? "");
  if (!userId) return null;
  return {
    id: r.id ?? base?.id,
    userId,
    score: r.score ?? base?.score ?? 0,
    youBring: Array.isArray(r.youBring) ? r.youBring : base?.youBring ?? [],
    theyBring: Array.isArray(r.theyBring) ? r.theyBring : base?.theyBring ?? [],
    sharedInterests: Array.isArray(r.sharedInterests) ? r.sharedInterests : base?.sharedInterests ?? [],
    status: r.status ?? base?.status ?? "new",
  };
}

function normalizeStage(value: unknown): Startup["stage"] {
  if (typeof value !== "string") return "Seed";
  const lower = value.toLowerCase();
  if (lower === "pre-seed" || lower === "preseed") return "Pre-seed";
  if (lower === "series a" || lower === "series-a") return "Series A";
  if (lower === "seed") return "Seed";
  if (value === "Pre-seed" || value === "Seed" || value === "Series A") return value;
  return "Seed";
}

export function normalizeStartup(raw: unknown, seed?: Startup): Startup | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Startup> & Record<string, unknown>;
  const base = seed;
  const name = String(r.name ?? base?.name ?? "");
  const slug = String(r.slug ?? (slugify(name) || (typeof r.id === "string" ? r.id : base?.slug ?? "")));
  if (!slug || !name) return null;

  const traction = r.traction as Startup["traction"] | undefined;
  const topMrr = typeof r.mrr === "string" ? r.mrr : undefined;

  return {
    id: typeof r.id === "string" ? r.id : base?.id ?? slug,
    name,
    slug,
    emoji: typeof r.emoji === "string" ? r.emoji : base?.emoji ?? "💼",
    tagline: typeof r.tagline === "string" ? r.tagline : base?.tagline ?? "",
    sector: typeof r.sector === "string" ? r.sector : base?.sector ?? "—",
    stage: normalizeStage(r.stage ?? base?.stage),
    ask: typeof r.ask === "string" ? r.ask : base?.ask ?? "—",
    valuation: typeof r.valuation === "string" ? r.valuation : base?.valuation ?? "—",
    traction: {
      mrr: traction?.mrr ?? topMrr ?? base?.traction?.mrr ?? "—",
      growth: traction?.growth ?? base?.traction?.growth ?? "—",
      customers: Number(traction?.customers ?? r.customers ?? base?.traction?.customers ?? 0) || 0,
    },
    founderId: typeof r.founderId === "string" ? r.founderId : base?.founderId ?? "u1",
    highlights: Array.isArray(r.highlights) ? r.highlights : base?.highlights ?? [],
    deckSlides: Array.isArray(r.deckSlides) ? r.deckSlides : base?.deckSlides ?? [],
  };
}

const MARKET_CATEGORIES = new Set<MarketCategory>([
  "Tools",
  "Services",
  "Templates",
  "Office Space",
  "Equipment",
]);

const MARKET_LISTING_TYPES = new Set<MarketListingType>([
  "saas",
  "oss",
  "api",
  "template",
  "course",
  "service",
  "mobile",
  "extension",
]);

export function normalizeMarketplaceProduct(
  raw: unknown,
  seed?: MarketplaceProduct,
): MarketplaceProduct | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<MarketplaceProduct> & Record<string, unknown>;
  const base = seed;
  const id = String(r.id ?? base?.id ?? "");
  if (!id) return null;
  const rawCategory = typeof r.category === "string" ? r.category : "";
  const category = MARKET_CATEGORIES.has(rawCategory as MarketCategory)
    ? (rawCategory as MarketCategory)
    : rawCategory.toLowerCase() === "templates"
      ? "Templates"
      : base?.category ?? "Tools";
  const listingType =
    typeof r.listingType === "string" && MARKET_LISTING_TYPES.has(r.listingType as MarketListingType)
      ? (r.listingType as MarketListingType)
      : base?.listingType ?? "template";
  return {
    id,
    title: String(r.title ?? r.name ?? base?.title ?? "Untitled listing"),
    category,
    sellerId: String(r.sellerId ?? base?.sellerId ?? "u1"),
    price: String(r.price ?? base?.price ?? "Free"),
    emoji: String(r.emoji ?? base?.emoji ?? "📦"),
    desc: String(r.desc ?? r.description ?? base?.desc ?? ""),
    rating: typeof r.rating === "number" ? r.rating : Number(r.rating) || base?.rating || 0,
    reviews: typeof r.reviews === "number" ? r.reviews : Number(r.reviews) || base?.reviews || 0,
    featured: Boolean(r.featured ?? base?.featured),
    listingType,
    tagline: typeof r.tagline === "string" ? r.tagline : base?.tagline,
    techStack: Array.isArray(r.techStack) ? (r.techStack as string[]) : base?.techStack ?? [],
    installs: typeof r.installs === "number" ? r.installs : base?.installs,
  };
}

export function eventPath(event: { slug?: string } | null | undefined): string {
  if (event?.slug) return `/app/events/${event.slug}`;
  if (import.meta.env.DEV) console.warn("[eventPath] missing slug on event", event);
  return "/app/events";
}

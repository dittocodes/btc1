import { eventsApi, talentApi } from "@/api/domains";
import type { Event, EventCategory } from "@/mocks/events";
import type { Listing, ListingType } from "@/mocks/jobs";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import { featureFlags } from "@/api/client";

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function createEventRecord(
  input: {
    title: string;
    category: EventCategory;
    date: string;
    location: string;
    desc: string;
    price: number;
    cover: string;
    hostId: string;
  },
): Promise<Event | null> {
  if (!featureFlags.USE_API_EVENTS || !hasAuthToken() || isDemoMode) return null;
  const id = `e-${Date.now()}`;
  const slug = slugify(input.title) || id;
  const payload: Event = {
    id,
    slug,
    title: input.title,
    category: input.category,
    hostId: input.hostId,
    date: new Date(input.date).toISOString(),
    duration: "2 hours",
    location: input.location,
    online: input.location.toLowerCase().includes("online"),
    cover: input.cover,
    emoji: "🎉",
    desc: input.desc,
    rsvpCount: 0,
    capacity: 100,
    price: input.price,
  };
  await eventsApi.create({ external_id: id, title: input.title, payload });
  return payload;
}

export async function createTalentListing(
  input: {
    type: ListingType;
    title: string;
    company: string;
    posterId: string;
    location: string;
    comp: string;
    tags: string[];
    desc: string;
  },
): Promise<Listing | null> {
  if (!featureFlags.USE_API_TALENT || !hasAuthToken() || isDemoMode) return null;
  const id = `j-${Date.now()}`;
  const payload: Listing = {
    id,
    type: input.type,
    title: input.title,
    company: input.company,
    posterId: input.posterId,
    logo: `https://i.pravatar.cc/100?u=${encodeURIComponent(input.company)}`,
    location: input.location,
    remote: input.location.toLowerCase().includes("remote"),
    comp: input.comp,
    tags: input.tags,
    desc: input.desc,
    postedAt: "just now",
    applicants: 0,
    matchScore: 85,
  };
  await talentApi.create({ external_id: id, title: input.title, payload });
  return payload;
}

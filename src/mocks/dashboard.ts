export type FeedItem =
  | { kind: "cofounder"; id: string; userId: string; score: number }
  | { kind: "event"; id: string; eventId: string }
  | { kind: "talent"; id: string; listingId: string }
  | { kind: "forum"; id: string; threadId: string }
  | { kind: "marketplace"; id: string; productId: string };

export const dashboardFeed: FeedItem[] = [
  { kind: "cofounder", id: "f1", userId: "u2", score: 94 },
  { kind: "event", id: "f2", eventId: "e1" },
  { kind: "talent", id: "f3", listingId: "j1" },
  { kind: "forum", id: "f4", threadId: "t1" },
  { kind: "talent", id: "f5", listingId: "j7" },
  { kind: "marketplace", id: "f6", productId: "m4" },
  { kind: "event", id: "f7", eventId: "e3" },
  { kind: "forum", id: "f8", threadId: "t5" },
  { kind: "cofounder", id: "f9", userId: "u4", score: 86 },
];

export const quickStats = [
  { label: "Profile views", value: 184, delta: "+24%", trend: [12, 18, 14, 22, 28, 31, 34] },
  { label: "Connections", value: 312, delta: "+8", trend: [298, 301, 304, 305, 308, 310, 312] },
  { label: "Open opportunities", value: 7, delta: "3 new", trend: [4, 5, 5, 6, 6, 7, 7] },
  { label: "Reputation", value: 1284, delta: "+42", trend: [1180, 1210, 1228, 1242, 1260, 1272, 1284] },
];

// ─── Today's focus (AI nudges) ───────────────────────────────────────
export type FocusNudge = {
  id: string;
  icon: "spark" | "fire" | "target" | "mail";
  tone: "primary" | "emerald" | "amber" | "pink";
  title: string;
  body: string;
  cta: string;
  to: string;
};

export const focusNudges: FocusNudge[] = [
  {
    id: "fn1",
    icon: "spark",
    tone: "primary",
    title: "Reply to Rahul Verma",
    body: "94% co-founder match. He viewed your profile twice this week — momentum is hot.",
    cta: "Send intro",
    to: "/app/profile/rahul-verma",
  },
  {
    id: "fn2",
    icon: "fire",
    tone: "pink",
    title: "Demo Day #7 closes in 14 days",
    body: "284 / 350 seats filled. Lock yours before the public tier opens.",
    cta: "RSVP now",
    to: "/app/events/demo-day-7",
  },
  {
    id: "fn3",
    icon: "target",
    tone: "emerald",
    title: "Your listing is under-tagged",
    body: "Adding 'Go' and 'Postgres' tags would surface it to ~340 more developers.",
    cta: "Edit listing",
    to: "/app/talent/manage",
  },
  {
    id: "fn4",
    icon: "mail",
    tone: "amber",
    title: "3 unread mentor replies",
    body: "Meera Iyer's office-hours thread expects a reply within 48h.",
    cta: "Open inbox",
    to: "/app/forum",
  },
];

// ─── Recent messages ─────────────────────────────────────────────────
export type ChatMessage = {
  id: string;
  fromId: string;
  preview: string;
  time: string;
  unread: boolean;
};

export const recentMessages: ChatMessage[] = [
  { id: "m1", fromId: "u2", preview: "Loved your NexaPay teardown. Quick coffee Thursday?", time: "8m", unread: true },
  { id: "m2", fromId: "u5", preview: "Sending the org-chart template now. Skim before our 1:1.", time: "1h", unread: true },
  { id: "m3", fromId: "u3", preview: "Endorsed you for fundraising — congrats again on the round 🎉", time: "3h", unread: true },
  { id: "m4", fromId: "u4", preview: "Can you intro me to your design lead? Building something similar.", time: "1d", unread: false },
];

// ─── Weekly reputation chart ─────────────────────────────────────────
export type RepPoint = { day: string; reputation: number; events: number };

export const reputationSeries: RepPoint[] = [
  { day: "Mon", reputation: 1242, events: 2 },
  { day: "Tue", reputation: 1248, events: 3 },
  { day: "Wed", reputation: 1255, events: 4 },
  { day: "Thu", reputation: 1263, events: 5 },
  { day: "Fri", reputation: 1271, events: 4 },
  { day: "Sat", reputation: 1278, events: 6 },
  { day: "Sun", reputation: 1284, events: 8 },
];

export const reputationBreakdown = [
  { label: "Forum upvotes", value: 18, color: "primary" },
  { label: "Endorsements", value: 12, color: "emerald" },
  { label: "Mentor replies", value: 8, color: "amber" },
  { label: "Event hosting", value: 4, color: "pink" },
];


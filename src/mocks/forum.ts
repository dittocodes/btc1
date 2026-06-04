import { Role } from "@/mocks/users";

export type Channel = {
  id: string;
  name: string;
  emoji: string;
  members: number;
  unread?: number;
  /** If set, only these roles can see the channel. */
  restrictTo?: Role[];
};

export const channels: Channel[] = [
  { id: "c1", name: "general", emoji: "💬", members: 8420, unread: 3 },
  { id: "c2", name: "fundraising", emoji: "💰", members: 2140 },
  { id: "c3", name: "engineering", emoji: "⚙️", members: 4280, unread: 12 },
  { id: "c4", name: "design", emoji: "🎨", members: 1820 },
  { id: "c5", name: "growth", emoji: "📈", members: 3120 },
  { id: "c6", name: "ai-ml", emoji: "🧠", members: 5680, unread: 1 },
  { id: "c7", name: "intros", emoji: "👋", members: 8420 },
  { id: "c8", name: "jobs", emoji: "💼", members: 6240 },
  { id: "c9", name: "vc-circle", emoji: "🔒", members: 84, restrictTo: ["investor", "admin"] },
];

export type Thread = {
  id: string;
  channelId: string;
  authorId: string;
  title: string;
  body: string;
  upvotes: number;
  downvotes: number;
  replies: number;
  postedAt: string;
  tags: string[];
  pinned?: boolean;
  trending?: boolean;
};

export const threads: Thread[] = [
  {
    id: "t1",
    channelId: "c2",
    authorId: "u1",
    title: "We just closed our seed round — AMA on what worked",
    body: "Closed ₹18Cr from Blume + Stellaris in 6 weeks. Happy to break down deck, list, intros, term sheet, anything. AMA below.",
    upvotes: 342,
    downvotes: 4,
    replies: 87,
    postedAt: "4h",
    tags: ["fundraising", "seed", "AMA"],
    pinned: true,
    trending: true,
  },
  {
    id: "t2",
    channelId: "c3",
    authorId: "u2",
    title: "Postgres or DynamoDB for a multi-tenant ledger?",
    body: "Strong opinions wanted. We have ~50k tenants, write-heavy, strict consistency. Going with PG + Citus right now but second-guessing.",
    upvotes: 128,
    downvotes: 8,
    replies: 42,
    postedAt: "1d",
    tags: ["postgres", "scaling", "fintech"],
    trending: true,
  },
  {
    id: "t3",
    channelId: "c6",
    authorId: "u6",
    title: "Open-sourced my college project: tiny LLM router",
    body: "100 LOC. Picks the cheapest model that meets latency SLO. Would love feedback before I post on HN.",
    upvotes: 96,
    downvotes: 2,
    replies: 18,
    postedAt: "6h",
    tags: ["llm", "oss", "projects"],
  },
  {
    id: "t4",
    channelId: "c4",
    authorId: "u4",
    title: "Stop using Inter for fintech. Here's why.",
    body: "Hot take incoming. Inter is great for SaaS but tabular numbers in Inter look like ass. Switch to JetBrains Mono or pay for Söhne Mono.",
    upvotes: 64,
    downvotes: 28,
    replies: 56,
    postedAt: "2h",
    tags: ["typography", "design"],
  },
  {
    id: "t5",
    channelId: "c5",
    authorId: "u3",
    title: "Cold outbound is back. Here's the playbook.",
    body: "Saw 8% reply rate this quarter on 1200 sends. Sharing the template + tooling. Personalization is the entire game.",
    upvotes: 218,
    downvotes: 12,
    replies: 64,
    postedAt: "8h",
    tags: ["growth", "outbound", "sales"],
    trending: true,
  },
  {
    id: "t6",
    channelId: "c9",
    authorId: "u3",
    title: "[VC-only] Q2 deal flow benchmarks across Bengaluru seed",
    body: "Sharing aggregated data from 14 funds: median round size, valuation, time-to-close, and cheque distribution. Full deck inside (NDA-equivalent: don't redistribute).",
    upvotes: 47,
    downvotes: 0,
    replies: 22,
    postedAt: "3h",
    tags: ["benchmarks", "seed", "private"],
    pinned: true,
  },
  {
    id: "t7",
    channelId: "c1",
    authorId: "u15",
    title: "Bootstrapped → ₹2.4Cr ARR in 11 months. AMA.",
    body: "We hit profitability before raising. Happy to share the playbook on community-led growth and the moment we decided to take VC money.",
    upvotes: 284,
    downvotes: 6,
    replies: 92,
    postedAt: "5h",
    tags: ["bootstrapping", "consumer", "AMA"],
    trending: true,
  },
  {
    id: "t8",
    channelId: "c6",
    authorId: "u16",
    title: "Open-sourced our Indic tokenizer",
    body: "11 Indian languages, 4x faster than SentencePiece on Devanagari. MIT-licensed. Looking for contributors.",
    upvotes: 412,
    downvotes: 3,
    replies: 38,
    postedAt: "9h",
    tags: ["llm", "oss", "indic"],
    trending: true,
  },
  {
    id: "t9",
    channelId: "c8",
    authorId: "u8",
    title: "Hiring founding iOS for Loom Health",
    body: "Healthtech, ₹40-60L + meaningful equity, Bengaluru. Looking for someone who's shipped offline-first apps. DM me.",
    upvotes: 38,
    downvotes: 1,
    replies: 12,
    postedAt: "1d",
    tags: ["hiring", "ios", "healthtech"],
  },
  {
    id: "t10",
    channelId: "c4",
    authorId: "u11",
    title: "How we ship a design review in 24 hours at Zerodha",
    body: "We replaced our weekly design review with an async written-doc culture. Velocity 3x'd. Sharing the template.",
    upvotes: 156,
    downvotes: 4,
    replies: 31,
    postedAt: "2d",
    tags: ["design", "process", "async"],
  },
  {
    id: "t11",
    channelId: "c9",
    authorId: "u10",
    title: "[VC-only] Anyone seeing reasonable seed valuations in vertical SaaS?",
    body: "Seeing ₹40-60Cr post on revenue-less seeds again. Curious what others are signing. Share data, not opinions.",
    upvotes: 22,
    downvotes: 0,
    replies: 18,
    postedAt: "6h",
    tags: ["valuations", "seed", "private"],
  },
];

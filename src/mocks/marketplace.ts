export type MarketCategory = "Tools" | "Services" | "Templates" | "Office Space" | "Equipment";

export type ListingType = "saas" | "oss" | "api" | "template" | "course" | "service" | "mobile" | "extension";

export type Product = {
  id: string;
  title: string;
  category: MarketCategory;
  sellerId: string;
  price: string;
  emoji: string;
  desc: string;
  rating: number;
  reviews: number;
  featured?: boolean;
  listingType?: ListingType;
  tagline?: string;
  techStack?: string[];
  installs?: number;
};

/** Alias for creator marketplace cards */
export type MarketplaceProduct = Product;

export const products: Product[] = [
  {
    id: "m1",
    title: "Investor outreach CRM (Notion template)",
    category: "Templates",
    sellerId: "u1",
    price: "₹999",
    emoji: "📊",
    desc: "The exact CRM Priya used to close NexaPay's seed in 6 weeks. 240+ pre-seeded investor profiles.",
    rating: 4.9,
    reviews: 84,
    featured: true,
    listingType: "template",
    tagline: "Close your seed round faster",
    techStack: ["Notion", "CRM"],
    installs: 240,
  },
  {
    id: "m2",
    title: "Co-working desk — Indiranagar (1 month)",
    category: "Office Space",
    sellerId: "u4",
    price: "₹8,500/mo",
    emoji: "🏢",
    desc: "Quiet 4-person studio. Fiber, espresso, 24/7. We're rarely there.",
    rating: 4.7,
    reviews: 12,
    listingType: "service",
    tagline: "Desk in Indiranagar",
    techStack: [],
    installs: 4,
  },
  {
    id: "m3",
    title: "MacBook Pro M2 (almost new)",
    category: "Equipment",
    sellerId: "u2",
    price: "₹1.4L",
    emoji: "💻",
    desc: "16GB / 512GB. 6 months old. AppleCare+ till 2027. Reason: switched to MBA.",
    rating: 5.0,
    reviews: 3,
  },
  {
    id: "m4",
    title: "Pitch deck review — 48hr turnaround",
    category: "Services",
    sellerId: "u3",
    price: "₹15,000",
    emoji: "📑",
    desc: "I've reviewed 800+ decks as an investor. Detailed Loom + slide-by-slide notes.",
    rating: 4.95,
    reviews: 142,
    featured: true,
    listingType: "service",
    tagline: "Investor-grade deck feedback",
    techStack: ["Pitch", "Fundraising"],
    installs: 142,
  },
  {
    id: "m5",
    title: "EdgeQueue Pro license (lifetime)",
    category: "Tools",
    sellerId: "u2",
    price: "₹4,999",
    emoji: "📬",
    desc: "Distributed job queue for edge runtimes. Pro adds web UI + alerting.",
    rating: 4.8,
    reviews: 56,
    listingType: "saas",
    tagline: "Edge job queue for builders",
    techStack: ["Rust", "TypeScript"],
    installs: 890,
  },
  {
    id: "m6",
    title: "Brand identity sprint (1 week)",
    category: "Services",
    sellerId: "u4",
    price: "₹85,000",
    emoji: "🎨",
    desc: "Logo, palette, typography, 3 mocks. For pre-launch startups only.",
    rating: 4.85,
    reviews: 28,
  },
  {
    id: "m7",
    title: "iOS architecture review",
    category: "Services",
    sellerId: "u9",
    price: "₹25,000",
    emoji: "📱",
    desc: "1-week deep dive on your codebase. Written report + 2-hr walkthrough.",
    rating: 4.9,
    reviews: 18,
  },
  {
    id: "m8",
    title: "Indic LLM eval suite",
    category: "Tools",
    sellerId: "u16",
    price: "₹14,999",
    emoji: "🪔",
    desc: "200+ prompts across 11 Indic languages. CSV + Python harness.",
    rating: 4.95,
    reviews: 42,
    featured: true,
    listingType: "api",
    tagline: "Eval Indic LLMs at scale",
    techStack: ["Python", "LLM"],
    installs: 420,
  },
  {
    id: "m9",
    title: "Growth audit (2 weeks)",
    category: "Services",
    sellerId: "u13",
    price: "₹65,000",
    emoji: "📈",
    desc: "Full funnel + lifecycle audit. Includes 3 experiments to run next quarter.",
    rating: 4.85,
    reviews: 21,
  },
  {
    id: "m10",
    title: "Designer-tested Figma starter kit",
    category: "Templates",
    sellerId: "u11",
    price: "₹2,499",
    emoji: "🧩",
    desc: "120 components, dark + light, Auto Layout + variables. Used by Zerodha team.",
    rating: 4.8,
    reviews: 64,
  },
  {
    id: "m11",
    title: "Product discovery workshop kit",
    category: "Templates",
    sellerId: "u12",
    price: "₹4,999",
    emoji: "🔍",
    desc: "Miro board + 14-page facilitator guide. Run a 2-day discovery sprint.",
    rating: 4.9,
    reviews: 36,
  },
];
